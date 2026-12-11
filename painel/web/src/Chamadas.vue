<script setup>
import { ref, watch, onMounted, computed } from 'vue'; import { api, dur, hora, n, periodo, STATUS } from './util.js'
const p = defineProps({ dias: Number, retorno: Boolean }), r = ref({ total: 0, itens: [] }), st = ref(''), busca = ref(''), pag = ref(0), vis = ref({})
const qs = () => { const { de, ate } = periodo(p.dias); return new URLSearchParams({ de, ate, status: st.value, busca: busca.value, retorno: p.retorno ? 1 : '' }) }
async function carrega() { r.value = await api(`chamadas?${qs()}&pagina=${pag.value}`) }
const reinicia = () => { pag.value = 0; carrega() }
onMounted(carrega); watch([() => p.dias, () => p.retorno, st], reinicia)
const paginas = computed(() => Math.max(1, Math.ceil(r.value.total / 25)))
const mostra = async c => { vis.value[c.id] = (await api('revelar', { id: c.id })).numero }
const feito = async c => { await api('retorno', { id: c.id }); carrega() }
</script>
<template><div class="card"><h2>{{ retorno ? 'Clientes para ligar de volta' : 'Histórico de chamadas' }}</h2><p class="sub">{{ retorno ? 'Desistiram na fila e ainda não tiveram retorno. A ligação é feita por si: este POC só recebe chamadas.' : n(r.total) + ' chamadas no período' }}</p>
  <div class="filtros" style="margin-bottom:12px"><template v-if="!retorno"><select v-model="st" aria-label="Resultado"><option value="">Todos os resultados</option><option v-for="(v, k) in STATUS" :key="k" :value="k">{{ v[1] }}</option></select></template><input v-model="busca" placeholder="Procurar número" aria-label="Procurar número" @keyup.enter="reinicia"><button @click="reinicia">Procurar</button><a :href="'/api/chamadas.csv?' + qs()" download><button>Exportar CSV</button></a></div>
  <div class="rola"><table v-if="r.itens.length"><thead><tr><th>Quando</th><th>Cliente</th><th>Resultado</th><th>Agente</th><th>Espera</th><th>Conversa</th><th></th></tr></thead><tbody><tr v-for="c in r.itens" :key="c.id"><td>{{ hora(c.inicio) }}</td><td>{{ vis[c.id] || c.numero }} <button v-if="!vis[c.id] && c.numero !== 'apagado'" class="link" @click="mostra(c)">mostrar</button></td><td><span class="tag" :class="STATUS[c.status][2]"><i>{{ STATUS[c.status][0] }}</i>{{ STATUS[c.status][1] }}</span></td><td>{{ c.agente || '–' }}</td><td>{{ dur(c.espera) }}</td><td>{{ dur(c.conversa) }}</td><td><button v-if="c.status === 'abandonada' && !c.retorno" @click="feito(c)">Já liguei</button><span v-else-if="c.retorno" class="sub">retorno feito</span></td></tr></tbody></table></div>
  <div v-if="!r.itens.length" class="vazio">Nada por aqui neste período</div>
  <div v-if="paginas > 1" class="filtros" style="margin-top:14px"><button :disabled="!pag" @click="pag--, carrega()">Anterior</button><span class="sub">página {{ pag + 1 }} de {{ paginas }}</span><button :disabled="pag + 1 >= paginas" @click="pag++, carrega()">Seguinte</button></div>
</div></template>
