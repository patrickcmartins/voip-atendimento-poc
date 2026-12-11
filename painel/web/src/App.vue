<script setup>
import { ref, onMounted } from 'vue'; import { api } from './util.js'
import AoVivo from './AoVivo.vue'; import Relatorios from './Relatorios.vue'; import Chamadas from './Chamadas.vue'; import Privacidade from './Privacidade.vue'
const e = ref(null), login = ref(false), senha = ref(''), erro = ref(''), aba = ref(location.hash.slice(1) || 'vivo'), dias = ref(1), agora = ref(Date.now()), caiu = ref(false); let es, delta = 0
const ABAS = { vivo: 'Ao vivo', relatorios: 'Relatórios', chamadas: 'Chamadas', retornos: 'Retornos', privacidade: 'Privacidade' }
if (!ABAS[aba.value]) aba.value = 'vivo'
const vai = k => { aba.value = k; location.hash = k }
function abre() { es?.close(); es = new EventSource('/api/stream'); es.onmessage = m => { e.value = JSON.parse(m.data); delta = e.value.agora - Date.now(); login.value = false; caiu.value = false }
  es.onerror = async () => { caiu.value = true; const r = await fetch('/api/auditoria').catch(() => null); if (r?.status === 401) { es.close(); login.value = true } } }
async function entra() { erro.value = ''; try { await api('login', { senha: senha.value }); senha.value = ''; abre() } catch (x) { erro.value = x.message } }
async function sai() { await api('logout', {}); es.close(); e.value = null; login.value = true }
const tema = () => { const d = document.documentElement, esc = d.dataset.theme ? d.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches; d.dataset.theme = localStorage.tema = esc ? 'light' : 'dark' }
onMounted(() => { if (localStorage.tema) document.documentElement.dataset.theme = localStorage.tema; abre(); setInterval(() => { agora.value = Date.now() + delta }, 1000) })
</script>
<template>
  <div v-if="login" class="login"><form class="card" @submit.prevent="entra"><h2>Painel de atendimento</h2><label class="sub" for="s">Senha</label><input id="s" v-model="senha" type="password" autocomplete="current-password" autofocus><span v-if="erro" class="erro" role="alert">{{ erro }}</span><button class="prim">Entrar</button></form></div>
  <template v-else-if="e">
    <header><b>Atendimento</b><nav><button v-for="(t, k) in ABAS" :key="k" :class="{ on: aba === k }" @click="vai(k)">{{ t }}<template v-if="k === 'retornos' && e.retornos"> ({{ e.retornos }})</template></button></nav><span v-if="caiu" class="erro">Sem ligação, a tentar de novo…</span><button class="link" @click="tema">Tema</button><button class="link" @click="sai">Sair</button></header>
    <main>
      <div v-if="['relatorios', 'chamadas', 'retornos'].includes(aba)" class="filtros"><button v-for="[d, t] in [[1, 'Hoje'], [7, '7 dias'], [30, '30 dias'], [90, '90 dias']]" :key="d" :class="{ on: dias === d }" @click="dias = d">{{ dias === d ? '✓ ' : '' }}{{ t }}</button></div>
      <AoVivo v-if="aba === 'vivo'" :e="e" :agora="agora" /><Relatorios v-else-if="aba === 'relatorios'" :dias="dias" />
      <Chamadas v-else-if="aba === 'chamadas' || aba === 'retornos'" :key="aba" :dias="dias" :retorno="aba === 'retornos'" /><Privacidade v-else />
    </main>
  </template>
</template>
