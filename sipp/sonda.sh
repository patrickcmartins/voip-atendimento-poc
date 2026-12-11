#!/bin/bash
# uma chamada nova por segundo, durante $1 segundos; imprime "inicio resultado"
for i in $(seq "$1"); do
  ( t=$(date +%s.%N); sipp 172.30.0.10:5060 -sf /cliente.xml -s 211234500 -m 1 -d 300 -p $((21000+i)) \
      -min_rtp_port $((40000+i*10)) -max_rtp_port $((40009+i*10)) -recv_timeout 4000 -timeout 6s -timeout_error -nostdin >/dev/null 2>&1 \
      && echo "$t OK" || echo "$t FALHA" ) &
  sleep 1
done; wait
