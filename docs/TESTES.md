# Resultados dos testes

11/12/2026, versão final, num portátil i7-1165G7 com 15 GB de RAM. Comando: `./testar.sh tudo`.

| Teste | Meta | Resultado |
|---|---|---|
| Chamada completa | atende e desliga bem | passou |
| 64 chamadas simultâneas, 30 s, com áudio | 0 falhas | **64 de 64**, sem erros de áudio no rtpengine |
| Derrubar o Kamailio ativo | voltar em 10 s | **0 falhas** em 30 chamadas |
| Derrubar um Asterisk | voltar em 10 s | **1 falha** em 30, a última 1 s após a queda |
| Derrubar um rtpengine | voltar em 10 s | **0 falhas** em 30 |

Na sonda de failover entra uma chamada nova por segundo.

**IA:** numa chamada automática com fala sintética, entendeu o problema e respondeu em 3,6 s, com erros de transcrição ("dá um erro" virou "da alma erro").

**Não testado:** operadora real, chamadas em curso durante uma queda, carga por horas, qualidade de áudio ouvida por uma pessoa, e a máquina de destino.
