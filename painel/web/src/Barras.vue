<script setup>
import { computed, ref } from 'vue'
const p = defineProps({ dados: Array, series: Array, rotulo: Function, formato: { type: Function, default: v => v }, linha: Boolean })
const W = 720, H = 220, E = 46, B = 24, dica = ref(null)
const soma = d => p.linha ? (d[p.series[0].k] || 0) : p.series.reduce((s, x) => s + (d[x.k] || 0), 0)
const max = computed(() => { const m = Math.max(1, ...p.dados.map(soma)), b = 10 ** Math.floor(Math.log10(m)); const t = [1, 2, 4, 5, 10].map(x => x * b).find(x => x >= m); return Math.max(t, p.linha ? 1 : 4) })
const passo = computed(() => (W - E) / Math.max(1, p.dados.length)), larg = computed(() => Math.min(24, passo.value * .68))
const cx = i => E + passo.value * (i + .5), y = v => 8 + (H - 8 - B) * (1 - v / max.value)
const pula = computed(() => Math.ceil(p.dados.length / 12))
const pontos = computed(() => p.dados.map((d, i) => ({ i, v: d[p.series[0].k] })).filter(x => x.v != null))
const traco = computed(() => pontos.value.map((x, i) => (i ? 'L' : 'M') + cx(x.i) + ' ' + y(x.v)).join(''))
const pilha = d => { let a = 0; const ativos = p.series.filter(s => d[s.k]); return ativos.map((s, i) => { const v = d[s.k], y1 = y(a), y0 = y(a += v), h = Math.max(1, y1 - y0 - (i ? 2 : 0)); return { cor: s.cor, y: y0, h, topo: i === ativos.length - 1 } }) }
const forma = (i, b) => { const x = cx(i) - larg.value / 2, w = larg.value, r = b.topo ? Math.min(4, b.h, w / 2) : 0; return `M${x} ${b.y + b.h}V${b.y + r}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}V${b.y + b.h}Z` }
</script>
<template><div class="graf" @mouseleave="dica = null">
  <div v-if="series.length > 1" class="leg"><span v-for="s in series" :key="s.k"><i :style="{ background: s.cor }" />{{ s.nome }}</span></div>
  <svg :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="series.map(s => s.nome).join(' e ')">
    <g v-for="k in [0, .5, 1]" :key="k"><line :x1="E" :x2="W" :y1="y(max * k)" :y2="y(max * k)" :stroke="k ? 'var(--grade)' : 'var(--base)'" /><text :x="E - 8" :y="y(max * k) + 4" text-anchor="end">{{ formato(max * k) }}</text></g>
    <template v-if="linha"><path :d="traco" fill="none" stroke="var(--s1)" stroke-width="2" stroke-linejoin="round" /><circle v-for="x in pontos" :key="x.i" :cx="cx(x.i)" :cy="y(x.v)" r="4" fill="var(--s1)" stroke="var(--sup)" stroke-width="2" /><line v-if="dica != null" :x1="cx(dica)" :x2="cx(dica)" y1="8" :y2="H - B" stroke="var(--base)" /></template>
    <g v-else v-for="(d, i) in dados" :key="i" :opacity="dica == null || dica === i ? 1 : .6"><path v-for="(b, j) in pilha(d)" :key="j" :d="forma(i, b)" :fill="b.cor" /></g>
    <template v-for="(d, i) in dados" :key="'x' + i"><text v-if="i % pula === 0" :x="cx(i)" :y="H - 5" text-anchor="middle">{{ rotulo(d) }}</text>
    <rect :x="E + passo * i" y="0" :width="passo" :height="H - B" fill="transparent" tabindex="0" :aria-label="rotulo(d) + ': ' + series.map(s => s.nome + ' ' + formato(d[s.k])).join(', ')" @mouseenter="dica = i" @focus="dica = i" @blur="dica = null" /></template>
  </svg>
  <div v-if="dica != null" class="dica" :style="{ left: Math.min(88, Math.max(12, cx(dica) / W * 100)) + '%', top: '45%' }"><em>{{ rotulo(dados[dica]) }}</em><div v-for="s in series" :key="s.k"><b>{{ formato(dados[dica][s.k]) }}</b> <em>{{ s.nome }}</em></div></div>
  <details><summary>Ver como tabela</summary><div class="rola"><table><thead><tr><th></th><th v-for="s in series" :key="s.k">{{ s.nome }}</th></tr></thead><tbody><tr v-for="(d, i) in dados" :key="i"><td>{{ rotulo(d) }}</td><td v-for="s in series" :key="s.k">{{ formato(d[s.k]) }}</td></tr></tbody></table></div></details>
</div></template>
