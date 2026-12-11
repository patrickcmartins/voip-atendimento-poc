// Painel da fila. Sem dependencias: AMI (Asterisk), SQLite nativo do Node e SSE para o navegador.
import http from 'node:http'; import net from 'node:net'; import dgram from 'node:dgram'
import { DatabaseSync } from 'node:sqlite'; import crypto from 'node:crypto'
import fs from 'node:fs'; import path from 'node:path'

const E = process.env
const SENHA = E.PAINEL_SENHA || '', AMI = E.AMI_SECRET || ''
if (SENHA.length < 12 || AMI.length < 12) { console.error('Defina PAINEL_SENHA e AMI_SECRET no .env (12+ caracteres)'); process.exit(1) }
const SLA = +E.SLA_SEGUNDOS || 60, DIAS_NUM = +E.RETENCAO_NUMERO_DIAS || 30, DIAS_REG = +E.RETENCAO_REGISTO_DIAS || 365
const ASTERISKS = { asterisk1: '172.30.0.31', asterisk2: '172.30.0.32' }
const now = () => Date.now()

// ---------- banco ----------
const db = new DatabaseSync(E.DB || '/data/painel.db')
db.exec(`PRAGMA journal_mode=WAL; PRAGMA secure_delete=ON;
CREATE TABLE IF NOT EXISTS chamadas(id TEXT PRIMARY KEY,no TEXT,numero TEXT,destino TEXT,inicio INTEGER,fila INTEGER,atendida INTEGER,fim INTEGER,status TEXT,agente TEXT,retorno INTEGER);
CREATE INDEX IF NOT EXISTS ix_inicio ON chamadas(inicio);
CREATE TABLE IF NOT EXISTS auditoria(quando INTEGER,ip TEXT,acao TEXT,detalhe TEXT);
UPDATE chamadas SET status='interrompida',fim=COALESCE(atendida,fila,inicio) WHERE fim IS NULL OR fim<COALESCE(atendida,fila,inicio);`)
const grava = db.prepare(`INSERT INTO chamadas(id,no,numero,destino,inicio,fila,atendida,fim,status,agente) VALUES(?,?,?,?,?,?,?,?,?,?)
 ON CONFLICT(id) DO UPDATE SET fila=excluded.fila,atendida=excluded.atendida,fim=excluded.fim,status=excluded.status,agente=excluded.agente`)
const audita = (ip, acao, detalhe = '') => db.prepare('INSERT INTO auditoria VALUES(?,?,?,?)').run(now(), ip, acao, detalhe)
function limpeza() { // RGPD: minimizacao automatica
  db.prepare("UPDATE chamadas SET numero='' WHERE inicio<? AND numero<>''").run(now() - DIAS_NUM * 864e5)
  db.prepare('DELETE FROM chamadas WHERE inicio<?').run(now() - DIAS_REG * 864e5)
  db.prepare('DELETE FROM auditoria WHERE quando<?').run(now() - 365 * 864e5)
}
limpeza(); setInterval(limpeza, 36e5)
const mascara = n => !n ? 'apagado' : n.length < 4 ? '•••' : '••• ••• ' + n.slice(-3)

// ---------- estado ao vivo ----------
const vivas = new Map(), membros = new Map(), saude = {}
const salvar = c => grava.run(c.id, c.no, c.numero, c.destino, c.inicio, c.fila ?? null, c.atendida ?? null, c.fim ?? null, c.status, c.agente ?? null)
const num = s => String(s || '').replace(/[^0-9+]/g, '').slice(0, 20)
const curto = s => String(s || '').replace(/^PJSIP\//, '').replace(/-[0-9a-f]+$/, '')
function pega(no, e, uid = e.Uniqueid) {
  const id = no + ':' + uid
  if (!vivas.has(id)) vivas.set(id, { id, no, canal: e.Channel, numero: num(e.CallerIDNum), destino: num(e.Exten), inicio: now(), status: 'saudacao' })
  return vivas.get(id)
}
function termina(c, status) { if (!vivas.has(c.id)) return; c.fim = now(); c.status = status; salvar(c); vivas.delete(c.id) }
function evento(no, e) {
  const id = no + ':' + (e.Uniqueid || ''), c = vivas.get(id)
  switch (e.Event) {
    case 'Newchannel': if (e.Context === 'entrada') salvar(pega(no, e)); break
    case 'QueueEntry': { const x = pega(no, e); if (x.atendida) break; x.status = 'espera'; x.fila ??= now() - (+e.Wait || 0) * 1000; x.inicio = Math.min(x.inicio, x.fila); salvar(x); break }
    case 'QueueCallerJoin': { const x = pega(no, e); x.status = 'espera'; x.fila = now(); salvar(x); break }
    case 'UserEvent': if (e.UserEvent === 'IA' && c) { c.ia = true; c.status = 'ia'; salvar(c) } break
    case 'QueueCallerAbandon': if (c) c.abandonou = true; break
    case 'AgentConnect': { const x = pega(no, e); x.status = 'falando'; x.atendida = now(); x.agente = curto(e.MemberName); salvar(x); break }
    case 'Hangup': if (c) termina(c, c.atendida ? 'atendida' : c.fila ? 'abandonada' : c.ia ? 'ia' : 'saudacao'); break
    case 'QueueMember': case 'QueueMemberStatus': case 'QueueMemberPause': {
      const n = curto(e.Name || e.MemberName), m = membros.get(n) || { nome: n, nos: {} }
      m.nos[no] = { status: +e.Status, pausado: e.Paused === '1' }; membros.set(n, m)
    }
  }
}

// ---------- AMI ----------
const socks = {}
function liga(no, ip) {
  let buf = '', vivo = true, s = net.connect(5038, ip)
  const cai = () => { if (!vivo) return; vivo = false; s.destroy(); delete socks[no]
    for (const c of [...vivas.values()]) if (c.no === no) termina(c, 'interrompida')
    for (const m of membros.values()) delete m.nos[no]
    setTimeout(() => liga(no, ip), 2000) }
  s.setTimeout(15000, cai); s.on('error', cai); s.on('close', cai)
  const manda = o => s.write(Object.entries(o).map(([k, v]) => `${k}: ${v}`).join('\r\n') + '\r\n\r\n')
  s.on('connect', () => manda({ Action: 'Login', Username: 'painel', Secret: AMI, Events: 'on', ActionID: 'login' }))
  s.on('data', d => {
    buf += d.toString(); let i
    while ((i = buf.indexOf('\r\n\r\n')) >= 0) {
      const e = {}; for (const l of buf.slice(0, i).split('\r\n')) { const p = l.indexOf(':'); if (p > 0) e[l.slice(0, p)] = l.slice(p + 1).trim() }
      buf = buf.slice(i + 4)
      if (e.ActionID === 'login') {
        if (e.Response !== 'Success') { console.error(no, 'login AMI recusado'); return cai() }
        socks[no] = manda; manda({ Action: 'QueueStatus' })
      } else if (e.Event) evento(no, e)
    }
  })
  const t = setInterval(() => { if (!vivo) return clearInterval(t); if (socks[no]) { manda({ Action: 'Ping' }); manda({ Action: 'QueueStatus' }) } }, 5000)
}
for (const [no, ip] of Object.entries(ASTERISKS)) liga(no, ip)

// ---------- saude dos componentes ----------
const alvos = { 'kamailio1': ['172.30.0.11', 5060], 'kamailio2': ['172.30.0.12', 5060], 'IP virtual': ['172.30.0.10', 5060], rtpengine1: ['172.30.0.21', 2223], rtpengine2: ['172.30.0.22', 2223] }
const visto = {}, udp = dgram.createSocket('udp4')
udp.on('message', (m, r) => { for (const [n, [ip]] of Object.entries(alvos)) if (ip === r.address) visto[n] = now() })
udp.on('error', () => {})
udp.bind(5099, () => setInterval(() => {
  for (const [n, [ip, porta]] of Object.entries(alvos)) {
    const x = crypto.randomBytes(6).toString('hex')
    const msg = porta === 2223 ? `${x} d7:command4:pinge` : `OPTIONS sip:${ip} SIP/2.0\r\nVia: SIP/2.0/UDP ${E.MEU_IP}:5099;branch=z9hG4bK${x}\r\nMax-Forwards: 5\r\nFrom: <sip:painel@${E.MEU_IP}>;tag=${x}\r\nTo: <sip:${ip}>\r\nCall-ID: ${x}\r\nCSeq: 1 OPTIONS\r\nContent-Length: 0\r\n\r\n`
    udp.send(msg, porta, ip, () => {})
  }
  for (const n of Object.keys(alvos)) saude[n] = now() - (visto[n] || 0) < 4000
  for (const n of Object.keys(ASTERISKS)) saude[n] = !!socks[n]
}, 1000))

// ---------- consultas ----------
const inicioDia = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x.getTime() }
const media = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null
const p95 = a => a.length ? a.sort((x, y) => x - y)[Math.ceil(a.length * .95) - 1] : null
const linhas = (de, ate) => db.prepare('SELECT * FROM chamadas WHERE inicio>=? AND inicio<? AND fim IS NOT NULL').all(de, ate)
const espera = c => ((c.atendida || c.fim) - c.fila) / 1000, conversa = c => (c.fim - c.atendida) / 1000
function resumo(l) {
  const at = l.filter(c => c.status === 'atendida' || c.atendida), ab = l.filter(c => c.status === 'abandonada'), fila = at.length + ab.length
  return { total: l.length, atendidas: at.length, abandonadas: ab.length, ia: l.filter(c => c.status === 'ia').length, saudacao: l.filter(c => c.status === 'saudacao').length, interrompidas: l.filter(c => c.status === 'interrompida').length,
    taxaAbandono: fila ? ab.length / fila : null, esperaMedia: media(at.filter(c => c.fila).map(espera)), esperaP95: p95(at.filter(c => c.fila).map(espera)),
    conversaMedia: media(at.map(conversa)), sla: fila ? at.filter(c => c.fila && espera(c) <= SLA).length / fila : null }
}
function relatorio(de, ate) {
  const l = linhas(de, ate), porHora = Array.from({ length: 24 }, (_, h) => ({ h, atendidas: 0, abandonadas: 0 })), calor = Array.from({ length: 7 }, () => Array(24).fill(0)), dias = {}, ag = {}
  for (let d = inicioDia(de), i = 0; d < ate && i < 400; i++) { dias[d] = []; const x = new Date(d); x.setDate(x.getDate() + 1); d = x.getTime() }
  for (const c of l) {
    const d = new Date(c.inicio); calor[d.getDay()][d.getHours()]++; (dias[inicioDia(c.inicio)] ??= []).push(c)
    if (c.atendida) { porHora[d.getHours()].atendidas++; (ag[c.agente] ??= []).push(c) } else if (c.status === 'abandonada') porHora[d.getHours()].abandonadas++
  }
  return { sla: SLA, atual: resumo(l), anterior: resumo(linhas(de - (ate - de), de)), porHora, calor,
    dias: Object.entries(dias).map(([d, x]) => ({ d: +d, ...resumo(x) })),
    agentes: Object.entries(ag).map(([nome, x]) => ({ nome, atendidas: x.length, conversaMedia: media(x.map(conversa)), conversaTotal: x.reduce((s, c) => s + conversa(c), 0) })).sort((a, b) => b.atendidas - a.atendidas) }
}
const STATUS = ['atendida', 'ia', 'abandonada', 'saudacao', 'interrompida']
function lista(q, limite, pulo) {
  let w = 'inicio>=? AND inicio<? AND fim IS NOT NULL', p = [+q.get('de') || inicioDia(now()), +q.get('ate') || now()]
  if (STATUS.includes(q.get('status'))) { w += ' AND status=?'; p.push(q.get('status')) }
  if (q.get('retorno') === '1') w += " AND status='abandonada' AND retorno IS NULL AND numero<>''"
  const b = num(q.get('busca')); if (b) { w += ' AND numero LIKE ?'; p.push('%' + b + '%') }
  return { total: db.prepare(`SELECT count(*) n FROM chamadas WHERE ${w}`).get(...p).n,
    itens: db.prepare(`SELECT * FROM chamadas WHERE ${w} ORDER BY inicio DESC LIMIT ? OFFSET ?`).all(...p, limite, pulo)
      .map(c => ({ ...c, numero: mascara(c.numero), espera: c.fila ? espera(c) : null, conversa: c.atendida ? conversa(c) : null })) }
}
let hojeCache = null, hojeT = 0
function estado() {
  if (now() - hojeT > 3000) { hojeCache = resumo(linhas(inicioDia(now()), now() + 1)); hojeT = now() }
  const ch = [...vivas.values()].map(c => ({ id: c.id, no: c.no, numero: mascara(c.numero), status: c.status, agente: c.agente, desde: c.atendida || c.fila || c.inicio }))
  const agentes = [...membros.values()].map(m => {
    const v = Object.values(m.nos), falando = ch.filter(c => c.agente === m.nome && c.status === 'falando').length
    return { nome: m.nome, chamadas: falando, desde: Math.min(...ch.filter(c => c.agente === m.nome).map(c => c.desde)),
      estado: !v.length ? 'offline' : falando ? 'falando' : v.some(x => x.pausado) ? 'pausa' : v.some(x => x.status === 6 || x.status === 7) ? 'tocando' : v.some(x => x.status === 1 || x.status === 2) ? 'livre' : 'offline', pausado: v.some(x => x.pausado) }
  }).sort((a, b) => a.nome.localeCompare(b.nome))
  return { agora: now(), sla: SLA, chamadas: ch.sort((a, b) => a.desde - b.desde), agentes, saude, hoje: hojeCache, retornos: db.prepare("SELECT count(*) n FROM chamadas WHERE status='abandonada' AND retorno IS NULL AND numero<>'' AND inicio>=?").get(inicioDia(now())).n }
}

// ---------- HTTP ----------
const CHAVE = crypto.randomBytes(32), assina = s => crypto.createHmac('sha256', CHAVE).update(s).digest('base64url')
const igual = (a, b) => { const x = crypto.createHash('sha256').update(a).digest(), y = crypto.createHash('sha256').update(b).digest(); return crypto.timingSafeEqual(x, y) }
const logado = r => { const t = /(?:^|; )s=([^;]+)/.exec(r.headers.cookie || '')?.[1] || '', [exp, sig] = t.split('.'); return !!sig && igual(sig, assina(exp)) && +exp > now() }
const falhas = new Map(); setInterval(() => falhas.clear(), 3e5)
const corpo = r => new Promise((ok, no) => { let b = ''; r.on('data', d => { b += d; if (b.length > 1e4) { no(new Error('grande')); r.destroy() } }); r.on('end', () => { try { ok(JSON.parse(b || '{}')) } catch (e) { no(e) } }) })
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' }
const clientes = new Set()
setInterval(() => { if (!clientes.size) return; const s = `data: ${JSON.stringify(estado())}\n\n`; for (const c of clientes) if (logado(c.req)) c.write(s); else c.end() }, 1000)
const RAIZ = path.resolve('dist')

http.createServer(async (q, r) => {
  const json = (o, s = 200) => { r.writeHead(s, { 'content-type': 'application/json', 'cache-control': 'no-store' }); r.end(JSON.stringify(o)) }
  r.setHeader('x-content-type-options', 'nosniff'); r.setHeader('x-frame-options', 'DENY'); r.setHeader('referrer-policy', 'no-referrer')
  r.setHeader('content-security-policy', "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:")
  try {
    const u = new URL(q.url, 'http://x'), p = u.pathname, ip = q.socket.remoteAddress, post = q.method === 'POST'
    if (!p.startsWith('/api/')) {
      let f = path.join(RAIZ, p === '/' ? 'index.html' : path.normalize(p))
      if (!f.startsWith(RAIZ + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) f = path.join(RAIZ, 'index.html')
      r.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' }); return fs.createReadStream(f).pipe(r)
    }
    if (post && !/^application\/json/.test(q.headers['content-type'] || '')) return json({ erro: 'json' }, 415)
    if (p === '/api/login' && post) {
      if ((falhas.get(ip) || 0) >= 10) return json({ erro: 'Muitas tentativas. Aguarde 5 minutos.' }, 429)
      const b = await corpo(q)
      if (!igual(String(b.senha || ''), SENHA)) { falhas.set(ip, (falhas.get(ip) || 0) + 1); audita(ip, 'login recusado'); return json({ erro: 'Senha incorreta' }, 401) }
      const exp = String(now() + 12 * 36e5); r.setHeader('set-cookie', `s=${exp}.${assina(exp)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=43200`); audita(ip, 'login'); return json({ ok: 1 })
    }
    if (!logado(q)) return json({ erro: 'login' }, 401)
    const g = u.searchParams
    if (p === '/api/logout' && post) { r.setHeader('set-cookie', 's=; HttpOnly; Path=/; Max-Age=0'); return json({ ok: 1 }) }
    if (p === '/api/stream') { r.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' }); r.write(`data: ${JSON.stringify(estado())}\n\n`); clientes.add(r); return q.on('close', () => clientes.delete(r)) }
    if (p === '/api/relatorio') return json(relatorio(+g.get('de') || inicioDia(now()), +g.get('ate') || now()))
    if (p === '/api/chamadas') return json(lista(g, 25, 25 * Math.max(0, parseInt(g.get('pagina')) || 0)))
    if (p === '/api/chamadas.csv') {
      audita(ip, 'exportou CSV'); const f = t => t ? new Date(t).toLocaleString('pt-PT') : ''
      r.writeHead(200, { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename=chamadas.csv' })
      return r.end('﻿inicio;numero;destino;resultado;agente;espera_s;conversa_s;servidor\n' + lista(g, 1e5, 0).itens.map(c => [f(c.inicio), c.numero, c.destino, c.status, c.agente || '', c.espera?.toFixed(0) ?? '', c.conversa?.toFixed(0) ?? '', c.no].join(';')).join('\n'))
    }
    if (p === '/api/auditoria') return json(db.prepare('SELECT * FROM auditoria ORDER BY quando DESC LIMIT 50').all())
    if (post) {
      const b = await corpo(q)
      if (p === '/api/revelar') { const c = db.prepare('SELECT numero FROM chamadas WHERE id=?').get(String(b.id)); audita(ip, 'revelou numero', String(b.id)); return json({ numero: c?.numero || '' }) }
      if (p === '/api/retorno') { db.prepare('UPDATE chamadas SET retorno=? WHERE id=?').run(now(), String(b.id)); audita(ip, 'retorno feito', String(b.id)); return json({ ok: 1 }) }
      if (p === '/api/pausar') {
        if (!membros.has(b.nome)) return json({ erro: 'agente' }, 404)
        for (const m of Object.values(socks)) { m({ Action: 'QueuePause', Interface: 'PJSIP/' + b.nome, Paused: b.pausar ? 'true' : 'false' }); m({ Action: 'QueueStatus' }) }
        audita(ip, b.pausar ? 'pausou agente' : 'retomou agente', b.nome); return json({ ok: 1 })
      }
      const n = num(b.numero); if (p.startsWith('/api/rgpd/') && n.length < 4) return json({ erro: 'numero invalido' }, 400)
      if (p === '/api/rgpd/consultar') { audita(ip, 'RGPD consulta'); return json(db.prepare('SELECT * FROM chamadas WHERE numero=? ORDER BY inicio DESC').all(n)) }
      if (p === '/api/rgpd/apagar') { const x = db.prepare("UPDATE chamadas SET numero='' WHERE numero=?").run(n); audita(ip, 'RGPD apagou', x.changes + ' registos'); return json({ apagados: Number(x.changes) }) }
    }
    json({ erro: 'nao encontrado' }, 404)
  } catch (e) { console.error(e.message); if (!r.headersSent) json({ erro: 'erro' }, 400) }
}).listen(8088, () => console.log('painel na porta 8088'))
