FROM debian:trixie-slim
RUN apt-get update && apt-get install -y --no-install-recommends kamailio kamailio-utils-modules keepalived iproute2 && rm -rf /var/lib/apt/lists/*
COPY kamailio.cfg dispatcher.list /etc/kamailio/
COPY start.sh /start.sh
CMD ["bash","/start.sh"]
