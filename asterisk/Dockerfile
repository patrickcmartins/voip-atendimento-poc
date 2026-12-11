FROM alpine:3.22 AS voz
RUN apk add --no-cache espeak-ng sox
RUN espeak-ng -v pt -s 150 -w /s.wav "Olá. Bem-vindo ao suporte. Aguarde um momento, já vamos atender." && sox /s.wav -r 8000 -c 1 -b 16 /saudacao.wav
FROM alpine:3.22
RUN apk add --no-cache asterisk asterisk-sounds-en asterisk-sounds-moh
COPY --from=voz /saudacao.wav /var/lib/asterisk/sounds/saudacao.wav
COPY *.conf /etc/asterisk/
CMD ["sh","-c","sed -i \"s/@AMI_SECRET@/$AMI_SECRET/\" /etc/asterisk/manager.conf && exec asterisk -f"]
