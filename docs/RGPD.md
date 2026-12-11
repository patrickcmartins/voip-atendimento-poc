# RGPD (a "LGPD" de Portugal)

Com clientes em Portugal aplica-se o **RGPD**. A LGPD só entra se também atenderem pessoas no Brasil. Isto é apoio técnico: **o jurídico ou o DPO precisa validar antes de clientes reais**.

## O que já está no sistema

| Princípio | Como |
|---|---|
| Minimização | Só guarda número, horários, resultado e agente. **Sem gravação**: o módulo está desligado |
| Conservação limitada | Número apagado após 30 dias, registo após 365 (ajustável no `.env`) |
| Confidencialidade | Números mascarados no painel e no CSV; ver um número completo fica registado |
| Direitos do titular | Aba Privacidade: consultar e apagar por número |
| Logs | Sem números de telefone nos logs do Kamailio e do Asterisk |
| Acesso | Painel com senha, aberto só na própria máquina por padrão |

## IA por telefone

- A voz é convertida em texto **na própria máquina**; só o **texto** vai para o Claude (Anthropic).
- Nada é gravado em disco. `IA_LOG=1` mostra as frases no terminal: só para testes com dados fictícios.
- Antes de clientes reais: API com contrato de tratamento de dados e avaliação de impacto.

## O que falta antes de clientes reais

- [ ] Definir a base legal e atualizar a política de privacidade
- [ ] Contrato de subcontratante (art. 28) com a operadora e, depois, o fornecedor de IA
- [ ] Registo das atividades de tratamento (art. 30)
- [ ] Um utilizador por pessoa no painel, com HTTPS
- [ ] TLS/SRTP na voz
- [ ] Validar os prazos de 30 e 365 dias (são uma proposta minha)
- [ ] Cópias de segurança que respeitem os apagamentos

## Se um dia gravar ou usar IA

- Avisar no início da chamada e definir a base legal.
- Os prazos de gravação dependem da finalidade: ver a [deliberação CNPD 1039/2017](https://www.uc.pt/site/assets/files/475840/20170727_deliberacao_1039_cnpd_gravacao_chamadas.pdf).
- Fazer avaliação de impacto (art. 35).
- Dizer ao cliente que fala com uma IA. Confirmar o que o AI Act exige nessa data.
