#!/bin/bash
# Prepara o .env (senhas aleatorias) e sobe tudo. Pode rodar de novo sem perder nada.
set -e; cd "$(dirname "$0")"
docker compose version >/dev/null || { echo "Instale o Docker primeiro (veja docs/COMO-INSTALAR.md)"; exit 1; }
[ -f .env ] || { cp .env.example .env; chmod 600 .env; }
novo() { grep -q "^$1=." .env || { sed -i "/^$1=/d" .env; echo "$1=$(head -c 400 /dev/urandom | LC_ALL=C tr -dc 'A-Za-z0-9' | head -c 24)" >> .env; }; }
novo AMI_SECRET; novo PAINEL_SENHA; novo TELEFONE_SENHA
ip=$(ip -4 route get 1.1.1.1 2>/dev/null | sed -n 's/.* src \([0-9.]*\).*/\1/p'); [ -n "$ip" ] && sed -i "s/^LAN_IP=.*/LAN_IP=$ip/" .env
tz=$(timedatectl show -p Timezone --value 2>/dev/null); [ -n "$tz" ] && { sed -i '/^TZ_LOCAL=/d' .env; echo "TZ_LOCAL=$tz" >> .env; }
docker compose up -d --build
echo; echo "Painel: http://$(grep -q '^PAINEL_BIND=0' .env && echo "$ip" || echo localhost):8088"; echo "Senha:  $(sed -n 's/^PAINEL_SENHA=//p' .env)   (guardada em .env)"
