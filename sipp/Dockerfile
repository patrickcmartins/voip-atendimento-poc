FROM debian:trixie-slim
RUN apt-get update && apt-get install -y --no-install-recommends sip-tester && rm -rf /var/lib/apt/lists/*
RUN head -c 80000 /dev/urandom > /audio.ulaw
COPY cliente.xml sonda.sh /
RUN sed 's|<pause/>|<pause distribution="uniform" min="8000" max="50000"/>|' /cliente.xml > /demo.xml
