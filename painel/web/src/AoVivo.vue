<script setup>
import { computed } from 'vue'; import { api, dur, n, pct } from './util.js'
const p = defineProps({ e: Object, agora: Number })
const fila = computed(() => p.e.chamadas.filter(c => c.status === 'espera')), fala = computed(() => p.e.chamadas.filter(c => c.status === 'falando')), ola = computed(() => p.e.chamadas.filter(c => c.status === 'saudacao'))
const comIA = computed(() => p.e.chamadas.filter(c => c.status === 'ia'))
const seg = c => Math.max(0, (p.agora - c.desde) / 1000)
const EST = { livre: ['✓', 'Livre', 'bom'], falando: ['☎', 'Em chamada', 'neutro'], tocando: ['♪', 'A tocar', 'aviso'], pausa: ['‖', 'Em pausa', 'aviso'], offline: ['✕', 'Offline', 'mau'] }
const fora = computed(() => Object.entries(p.e.saude).filter(x => !x[1]).map(x => x[0]))
const cls = c => seg(c) > p.e.sla ? 'mau' : seg(c) > p.e.sla * .7 ? 'aviso' : ''
</script>
<template>
  <div v-if="fora.length" class="card alerta" role="alert"><b>Componente fora do ar:</b> {{ fora.join(', ') }}. As chamadas novas seguem pelo par de reserva, se ele estiver ativo.</div>
  <div class="grade">
    <div class="card heroi c4"><span class="sub">Clientes à espera agora</span><strong>{{ n(fila.length) }}</strong><span class="sub">maior espera: {{ fila.length ? dur(seg(fila[0])) : '–' }} · meta {{ dur(e.sla) }}</span></div>
    <div class="c8 tiles">
      <div class="tile"><span>Em conversa</span><strong>{{ n(fala.length) }}</strong><small>{{ comIA.length }} com a IA · {{ ola.length }} a ouvir a saudação</small></div>
      <div class="tile"><span>Recebidas hoje</span><strong>{{ n(e.hoje.total) }}</strong><small>{{ n(e.hoje.atendidas) }} atendidas</small></div>
      <div class="tile"><span>Dentro da meta</span><strong>{{ pct(e.hoje.sla) }}</strong><small>atendidas em até {{ e.sla }}s</small></div>
      <div class="tile"><span>Desistiram hoje</span><strong>{{ n(e.hoje.abandonadas) }}</strong><small>{{ e.retornos }} sem retorno</small></div>
    </div>
    <div class="card c7"><h2>Fila de espera</h2><p class="sub">Quem espera há mais tempo aparece primeiro</p>
      <div class="rola"><table v-if="fila.length"><thead><tr><th>#</th><th>Cliente</th><th>À espera</th><th>Meta</th><th>Servidor</th></tr></thead><tbody><tr v-for="(c, i) in fila.slice(0, 15)" :key="c.id"><td>{{ i + 1 }}</td><td>{{ c.numero }}</td><td>{{ dur(seg(c)) }}<span v-if="cls(c) === 'mau'"> · acima da meta</span></td><td><div class="medidor"><i :class="cls(c)" :style="{ width: Math.min(100, seg(c) / e.sla * 100) + '%' }" /></div></td><td>{{ c.no }}</td></tr></tbody></table></div>
      <p v-if="fila.length > 15" class="sub">e mais {{ fila.length - 15 }}</p><div v-if="!fila.length" class="vazio">Ninguém à espera</div></div>
    <div class="card c5"><h2>Agentes</h2><p class="sub">Em pausa, o agente não recebe novas chamadas</p>
      <div v-for="a in e.agentes" :key="a.nome" class="ag"><div class="av">{{ a.nome.slice(0, 1).toUpperCase() }}</div><div class="nome"><b>{{ a.nome }}</b><br><span class="tag" :class="EST[a.estado][2]"><i>{{ EST[a.estado][0] }}</i>{{ EST[a.estado][1] }}<template v-if="a.chamadas"> · {{ dur((agora - a.desde) / 1000) }}<template v-if="a.chamadas > 1"> · {{ a.chamadas }} chamadas</template></template></span></div><button :disabled="a.estado === 'offline'" @click="api('pausar', { nome: a.nome, pausar: !a.pausado })">{{ a.pausado ? 'Retomar' : 'Pausar' }}</button></div>
      <div v-if="!e.agentes.length" class="vazio">Nenhum agente ligado</div></div>
    <div class="card c7"><h2>Em conversa</h2><p class="sub">Chamadas com um agente neste momento</p>
      <div class="rola"><table v-if="fala.length"><thead><tr><th>Cliente</th><th>Agente</th><th>Duração</th><th>Servidor</th></tr></thead><tbody><tr v-for="c in fala" :key="c.id"><td>{{ c.numero }}</td><td>{{ c.agente }}</td><td>{{ dur(seg(c)) }}</td><td>{{ c.no }}</td></tr></tbody></table></div><p v-for="c in comIA" :key="c.id" class="sub" style="margin:10px 0 0">✦ {{ c.numero }} a falar com a IA há {{ dur(seg(c)) }}</p><div v-if="!fala.length && !comIA.length" class="vazio">Nenhuma conversa em curso</div></div>
    <div class="card c5"><h2>Saúde do sistema</h2><p class="sub">Cada peça tem um par de reserva</p><div class="saude"><span v-for="(ok, k) in e.saude" :key="k" class="tag" :class="ok ? 'bom' : 'mau'"><i>{{ ok ? '✓' : '✕' }}</i>{{ k }}: {{ ok ? 'no ar' : 'fora' }}</span></div></div>
  </div>
</template>
