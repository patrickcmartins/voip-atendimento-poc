FROM debian:trixie-slim
RUN apt-get update && apt-get install -y --no-install-recommends rtpengine-daemon rtpengine-utils && rm -rf /var/lib/apt/lists/*
CMD exec rtpengine --foreground --log-stderr --log-level=5 --table=-1 \
  --interface="internal/$MY_IP" --interface="external/$MY_IP!$LAN_IP" \
  --listen-ng="$MY_IP:2223" --listen-cli=127.0.0.1:9900 --port-min="$PMIN" --port-max="$PMAX" --timeout=60
