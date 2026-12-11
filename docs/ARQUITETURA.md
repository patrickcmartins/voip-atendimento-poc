# Arquitetura

```
 operadora (futuro) / chamadas simuladas
                 |
        IP virtual 172.30.0.10
        /                    \
  kamailio1  <-keepalived->  kamailio2      recebe e distribui (SIP)
        |                    |
  rtpengine1            rtpengine2          passa o áudio (RTP)
        |                    |
  asterisk1             asterisk2           atende, saudação, fila
        \                    /
         agente1      agente2               ramais simulados
                 |
              painel (Node + Vue)           AMI + SQLite
```

## O que acontece quando algo cai

| Cai | Chamadas novas | Chamadas em curso |
|---|---|---|
| Kamailio ativo | O IP virtual passa ao outro | Devem continuar, o áudio não passa por ele (não medido) |
| Um Asterisk | Vão para o outro | **Caem** as que estavam nele |
| Um rtpengine | Usam o outro | **Perdem o áudio** as que passavam nele |
| **A máquina inteira** | **Tudo para** | **Tudo para** |

## Limites deste POC

- Uma máquina só não é alta disponibilidade real. Produção pede pelo menos 2 servidores.
- Cada Asterisk tem a sua própria fila: a ordem de chegada não é global, e um mesmo agente pode receber duas chamadas (aparece no painel como "2 chamadas").
- Os agentes da fila são simulados. O softphone liga-se só à operadora simulada, para fazer chamadas.
- A voz da saudação é sintética e simples; troque `saudacao.wav`.
- Sem criptografia da voz (TLS/SRTP). Obrigatório discutir antes de ligar à operadora.
- O painel tem uma senha única, e o registo de acessos mostra o IP do Docker, não o da pessoa.

## Capacidade

Estimativa, **a confirmar com o volume real**: 40.000 clientes, 2% ligam por dia (800 chamadas), 15% na hora de pico, 5 minutos cada.

| Cenário | Canais (1% de bloqueio) | Equivale a |
|---|---|---|
| Pico normal (10 erlangs) | 18 | 1 E1 (30 canais) |
| Incidente, 5x (50 erlangs) | 64 | 3 E1 |

Isso dimensiona **linhas**. O número de agentes é outra conta: no pico normal são precisas pelo menos 11 pessoas (ou IA) em simultâneo.

## IA por telefone

```
telemóvel -> operadora simulada -> Kamailio -> rtpengine -> Asterisk -> ponte.py -> Whisper, Claude, Piper
```

- A ponte corre fora do Docker, com o Claude Code já autenticado e **sem ferramentas**.
- Cerca de 4 s até responder (medido numa chamada). Até 2 chamadas ao mesmo tempo, as outras vão para a fila.
- Se a IA falhar ou o cliente pedir uma pessoa, a chamada segue para a fila.
- Não conhece o software: só faz triagem. Falta dar-lhe os artigos de ajuda.
- É uma peça única, sem reserva. Para produção: API do Claude e voz em tempo real.
