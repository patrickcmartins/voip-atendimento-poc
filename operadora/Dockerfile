FROM alpine:3.22
RUN apk add --no-cache asterisk
COPY *.conf /etc/asterisk/
CMD ["sh","-c","sed -i \"s/@SENHA@/$TELEFONE_SENHA/; s/@LAN_IP@/$LAN_IP/\" /etc/asterisk/pjsip.conf && exec asterisk -f"]
