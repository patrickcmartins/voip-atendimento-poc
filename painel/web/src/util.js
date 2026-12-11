export const api = async (u, corpo) => {
  const r = await fetch('/api/' + u, corpo ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) } : {})
  const j = await r.json(); if (!r.ok) throw Object.assign(new Error(j.erro || 'Erro'), { status: r.status }); return j
}
export const dur = s => { if (s == null || !isFinite(s)) return '–'; s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}` }
export const pct = v => v == null ? '–' : (v * 100).toLocaleString('pt-PT', { maximumFractionDigits: 1 }) + '%'
export const n = v => v == null ? '–' : Number(v).toLocaleString('pt-PT')
export const hora = t => new Date(t).toLocaleString('pt-PT', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
export const STATUS = { atendida: ['✓', 'Atendida', 'bom'], ia: ['✦', 'Atendida pela IA', 'neutro'], abandonada: ['✕', 'Desistiu na fila', 'mau'], saudacao: ['–', 'Desligou na saudação', 'neutro'], interrompida: ['!', 'Interrompida', 'aviso'] }
export function periodo(p) { const d = new Date(); d.setHours(0, 0, 0, 0); if (p > 1) d.setDate(d.getDate() - p + 1); return { de: d.getTime(), ate: Date.now() } }
