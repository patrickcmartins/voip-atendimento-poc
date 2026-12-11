#!/bin/bash
# IA por telefone: Whisper + Claude + Piper. Rode ./instalar.sh antes. Baixa cerca de 1 GB na primeira vez.
# Uso: ./instalar-ia.sh [--preparar]   (--preparar so instala, nao liga)
set -e; cd "$(dirname "$0")"
command -v uv >/dev/null || { echo "Falta o uv. Rode: curl -LsSf https://astral.sh/uv/install.sh | sh   e abra outro terminal"; exit 1; }
command -v claude >/dev/null || { echo "Falta o Claude Code. Rode: curl -fsSL https://claude.ai/install.sh | bash   e depois: claude"; exit 1; }
[ -d ia/.venv ] || uv venv -q --python 3.12 ia/.venv
uv pip install -q --python ia/.venv/bin/python -r ia/requirements.txt
mkdir -p ia/modelos
ia/.venv/bin/python -W ignore - <<'P'
import os,shutil
from huggingface_hub import hf_hub_download as d
for e in ('','.json'):
    if not os.path.exists('ia/modelos/voz.onnx'+e): shutil.copy(d('rhasspy/piper-voices','pt/pt_PT/tugão/medium/pt_PT-tugão-medium.onnx'+e),'ia/modelos/voz.onnx'+e)
from faster_whisper import WhisperModel
WhisperModel('small',device='cpu',compute_type='int8',download_root='ia/modelos')
P
echo "IA instalada."; [ "$1" = --preparar ] && exit 0
[ -f .env ] || { echo "Rode ./instalar.sh primeiro"; exit 1; }
docker compose --profile telefone up -d --build
v() { sed -n "s/^$1=//p" .env; }
echo; echo "Conta SIP do telemovel (mesma rede Wi-Fi):"; echo "  utilizador: telefone"; echo "  senha:      $(v TELEFONE_SENHA)"; echo "  dominio:    $(v LAN_IP):5060  (UDP)"; echo "  ligar para: 211234567"
echo; echo "A IA fica ligada enquanto este terminal estiver aberto. Ctrl+C desliga."
exec ia/.venv/bin/python -W ignore -u ia/ponte.py
