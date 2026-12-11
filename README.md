# Atendimento por voz - POC

Central que **recebe** chamadas em alta disponibilidade (Kamailio, rtpengine e Asterisk em pares) com painel ao vivo e relatórios. Inclui um teste de atendimento por IA (Whisper, Claude e Piper).

![Painel](docs/img/painel-ao-vivo.png)

```bash
./instalar.sh   # sobe tudo e mostra a senha do painel
./demo.sh       # chamadas simuladas
./instalar-ia.sh # atendimento por IA, com o telemovel
./testar.sh     # chamada, carga de 64 e failover
```

- [Como instalar](docs/COMO-INSTALAR.md)
- [Arquitetura e limites](docs/ARQUITETURA.md)
- [Cotação](docs/COTACAO.md)
- [RGPD](docs/RGPD.md)
- [Resultados dos testes](docs/TESTES.md)
