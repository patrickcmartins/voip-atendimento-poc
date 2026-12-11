<script setup>
import { ref, onMounted } from 'vue'; import { api, hora, n, STATUS } from './util.js'
const num = ref(''), res = ref(null), msg = ref(''), conf = ref(false), aud = ref([])
const audit = async () => { aud.value = await api('auditoria') }; onMounted(audit)
async function faz(f) { msg.value = ''; try { await f() } catch (e) { msg.value = e.message } conf.value = false; audit() }
const consulta = () => faz(async () => { res.value = await api('rgpd/consultar', { numero: num.value }) })
const apaga = () => faz(async () => { const r = await api('rgpd/apagar', { numero: num.value }); msg.value = `Número apagado de ${r.apagados} registos.`; res.value = null })
</script>
<template><div class="grade"><div class="card c6"><h2>Pedido de um cliente (RGPD)</h2><p class="sub">Consultar ou apagar o número de telefone. Os totais dos relatórios mantêm-se.</p>
  <div class="filtros"><input v-model="num" placeholder="Número completo" aria-label="Número completo"><button class="prim" @click="consulta">Consultar</button><button v-if="!conf" :disabled="!num" @click="conf = true">Apagar…</button><template v-else><button class="perigo" @click="apaga">Confirmar: apagar de vez</button><button @click="conf = false">Cancelar</button></template></div>
  <p v-if="msg">{{ msg }}</p><template v-if="res"><p><b>{{ n(res.length) }}</b> registos deste número</p><table v-if="res.length"><tbody><tr v-for="c in res.slice(0, 20)" :key="c.id"><td>{{ hora(c.inicio) }}</td><td>{{ STATUS[c.status]?.[1] || 'Em curso' }}</td></tr></tbody></table></template></div>
  <div class="card c6"><h2>Registo de acessos</h2><p class="sub">Quem entrou, viu números ou exportou dados</p><table><tbody><tr v-for="(a, i) in aud.slice(0, 15)" :key="i"><td>{{ hora(a.quando) }}</td><td>{{ a.acao }}</td><td>{{ a.ip.replace('::ffff:', '') }}</td></tr></tbody></table></div></div></template>
