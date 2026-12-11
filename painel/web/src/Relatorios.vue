<script setup>
import { ref, watch, onMounted, computed } from 'vue'; import { api, dur, n, pct, periodo } from './util.js'; import Barras from './Barras.vue'
const p = defineProps({ dias: Number }), r = ref(null), carr = ref(false), cel = ref(null)
async function busca() { carr.value = true; const { de, ate } = periodo(p.dias); try { r.value = await api(`relatorio?de=${de}&ate=${ate}`) } finally { carr.value = false } }
onMounted(busca); watch(() => p.dias, busca)
const SEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'], RAMPA = ['#cce3fd', '#9dc8f7', '#6aabf1', '#338ced', '#2370cd', '#1757ac', '#0e3d7e']
const maxC = computed(() => Math.max(1, ...r.value.calor.flat())), cor = v => v ? RAMPA[Math.min(6, Math.floor(v / maxC.value * 6.99))] : 'var(--cal0)'
const S = [{ k: 'atendidas', nome: 'Atendidas', cor: 'var(--s1)' }, { k: 'abandonadas', nome: 'Desistiram', cor: 'var(--s2)' }]
const dif = (a, b, f) => a == null || b == null ? 'sem período anterior' : 'antes: ' + f(b)
</script>
<template><div v-if="r" :class="{ carregando: carr }" style="display:grid;gap:18px">
  <div class="tiles">
    <div class="tile"><span>Chamadas recebidas</span><strong>{{ n(r.atual.total) }}</strong><small>{{ dif(r.atual.total, r.anterior.total, n) }}</small></div>
    <div class="tile"><span>Dentro da meta ({{ r.sla }}s)</span><strong>{{ pct(r.atual.sla) }}</strong><small>{{ dif(r.atual.sla, r.anterior.sla, pct) }}</small></div>
    <div class="tile"><span>Taxa de desistência</span><strong>{{ pct(r.atual.taxaAbandono) }}</strong><small>{{ dif(r.atual.taxaAbandono, r.anterior.taxaAbandono, pct) }}</small></div>
    <div class="tile"><span>Espera média</span><strong>{{ dur(r.atual.esperaMedia) }}</strong><small>95% atendidos em até {{ dur(r.atual.esperaP95) }}</small></div>
    <div class="tile"><span>Conversa média</span><strong>{{ dur(r.atual.conversaMedia) }}</strong><small>{{ dif(r.atual.conversaMedia, r.anterior.conversaMedia, dur) }}</small></div>
  </div>
  <div class="grade">
    <div class="card c6"><h2>Chamadas por hora do dia</h2><p class="sub">Total do período, pela hora em que o cliente ligou</p><Barras :dados="r.porHora" :series="S" :rotulo="d => d.h + 'h'" :formato="n" /></div>
    <div class="card c6"><h2>Espera média por dia</h2><p class="sub">Minutos e segundos até um agente atender</p><Barras linha :dados="r.dias" :series="[{ k: 'esperaMedia', nome: 'Espera média', cor: 'var(--s1)' }]" :rotulo="d => new Date(d.d).toLocaleDateString('pt-PT', { day: '2-digit', month: '2-digit' })" :formato="dur" /></div>
    <div class="card c7"><h2>Quando os clientes ligam</h2><p class="sub">{{ cel || 'Passe o rato para ver o total. Mais escuro = mais chamadas' }}</p>
      <div class="rola"><div class="calor" style="min-width:520px" @mouseleave="cel = null"><span /><span v-for="h in 24" :key="h">{{ (h - 1) % 3 ? '' : h - 1 }}</span><template v-for="d in [1, 2, 3, 4, 5, 6, 0]" :key="d"><span>{{ SEM[d] }}</span><button v-for="(v, h) in r.calor[d]" :key="h" :style="{ background: cor(v) }" :aria-label="`${SEM[d]} ${h}h: ${v} chamadas`" @mouseenter="cel = `${SEM[d]}, ${h}h: ${v} chamadas`" @focus="cel = `${SEM[d]}, ${h}h: ${v} chamadas`" /></template></div></div></div>
    <div class="card c5"><h2>Desempenho por agente</h2><p class="sub">Só chamadas atendidas</p><div class="rola"><table v-if="r.agentes.length"><thead><tr><th>Agente</th><th>Atendidas</th><th>Conversa média</th><th>Tempo total</th></tr></thead><tbody><tr v-for="a in r.agentes" :key="a.nome"><td>{{ a.nome }}</td><td>{{ n(a.atendidas) }}</td><td>{{ dur(a.conversaMedia) }}</td><td>{{ dur(a.conversaTotal) }}</td></tr></tbody></table></div><div v-if="!r.agentes.length" class="vazio">Sem chamadas no período</div></div>
    <div class="card c12"><h2>Como terminaram as chamadas</h2><p class="sub">“Interrompida” é a chamada que caiu por falha de um servidor</p><div class="tiles"><div v-for="[k, t] in [['atendidas', 'Atendidas'], ['ia', 'Atendidas pela IA'], ['abandonadas', 'Desistiram na fila'], ['saudacao', 'Desligaram na saudação'], ['interrompidas', 'Interrompidas']]" :key="k"><span class="sub">{{ t }}</span><br><b>{{ n(r.atual[k]) }}</b> <span class="sub">{{ pct(r.atual.total ? r.atual[k] / r.atual.total : null) }}</span></div></div></div>
  </div></div></template>
