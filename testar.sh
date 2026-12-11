#!/bin/bash
# Testa o ambiente. Uso: ./testar.sh [chamada|carga|failover|tudo]
# O failover derruba containers DESTE projeto de proposito e religa em seguida.
cd "$(dirname "$0")"; erro=0
T="docker exec voip-testador"
totais() { for n in 1 2; do docker exec voip-rtpengine$n rtpengine-ctl -ip 127.0.0.1 -port 9900 list totals 2>/dev/null | grep -iE 'total relayed packets *(\(total\))? *:|relayed packet errors' | sed "s/^/  rtpengine$n: /"; done; }
sip() { $T sipp 172.30.0.10:5060 -sf /cliente.xml -s 211234500 -nostdin -min_rtp_port 10000 -max_rtp_port 19999 "$@" > /tmp/voip-sipp.$$ 2>&1; rc=$?; grep -E 'Successful call|Failed call|Peak was' /tmp/voip-sipp.$$ | tail -3; rm -f /tmp/voip-sipp.$$; return $rc; }
chamada() { echo "== 1 chamada"; sip -m 1 -d 6000 -timeout 20s && echo PASSOU || { echo FALHOU; erro=1; }; }
carga() { local n=${CANAIS:-64}; echo "== $n simultaneas"; sip -m $n -l $n -r 8 -d 30000 -timeout 90s && echo PASSOU || { echo FALHOU; erro=1; }; totais; }
failover() {
  local atual; docker exec voip-kamailio1 ip a | grep -q 172.30.0.10/ && atual=kamailio1 || atual=kamailio2
  for c in $atual asterisk1 rtpengine1; do
    echo "== derrubando $c"
    $T bash /sonda.sh 30 > /tmp/voip-sonda.$$ & p=$!
    sleep 5; k=$(date +%s.%N); docker kill voip-$c >/dev/null; wait $p
    docker start voip-$c >/dev/null
    sort -n /tmp/voip-sonda.$$ | awk -v k=$k '{ok=($2=="OK"); n++; if(!ok){f++; if($1>k)u=$1; else a++}} ok&&$1>k{b++} END{d=u?u-k:0; printf "  %d chamadas, %d falhas; antes da queda: %d falhas; ultima falha %.1fs apos a queda\n",n,f,a,d; exit !(b>5 && a+0==0 && d<=10)}' && echo PASSOU || { echo FALHOU; erro=1; }
    rm -f /tmp/voip-sonda.$$; sleep 20
  done
}
case ${1:-tudo} in chamada) chamada;; carga) carga;; failover) failover;; tudo) chamada; carga; failover;; *) echo "uso: $0 [chamada|carga|failover|tudo]"; exit 2;; esac
exit $erro
