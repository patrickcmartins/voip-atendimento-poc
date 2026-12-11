#!/bin/bash
# Chamadas simuladas para demonstrar o painel. Uso: ./demo.sh [quantas] (padrao 60, uma a cada 4 s)
docker exec voip-testador sipp 172.30.0.10:5060 -sf /demo.xml -s 211234567 -m "${1:-60}" -r 1 -rp 4000 -nostdin -min_rtp_port 20000 -max_rtp_port 29999 >/dev/null 2>&1
echo "fim da demonstracao"
