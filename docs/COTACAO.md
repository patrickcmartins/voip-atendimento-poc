# Cotação - Portugal

Pesquisa de 10-11/12/2026. Preços publicados pelos fornecedores, **sem IVA quando indicado**. Não são propostas.

## Recomendação

1. **Número geográfico (21/22) em SIP trunk.** Receber chamada não custa por minuto à empresa, na maioria dos casos.
2. Pedir proposta de **30 canais** (com expansão para 60+) a Let's Call, MEO, NOS e Vodafone.
3. **Callback só como complemento**, para quem desistiu na fila.
4. **Não** contratar E1, 808 nem 800 por agora.

## Equivalências Brasil / Portugal

| Brasil | Portugal | Observação |
|---|---|---|
| DID | DDI / número geográfico 21, 22 | |
| 0800 | **800** | a empresa paga tudo |
| 4004 | **808** | custo partilhado; não serve como única linha de apoio |
| E1 (30 canais) | **Acesso primário RDSI (PRI), 30 canais** | em fim de vida; o substituto é o SIP trunk |
| LGPD | **RGPD** | ver RGPD.md |

A lei (DL 59/2021) exige uma linha **gratuita, geográfica ou móvel** para o consumidor: [resumo jurídico](https://www.mlgts.pt/xms/files/site_2018/Newsletters/2021/Legal_Alert_Novas_regras_sobre_linhas_telefonicas_ao_dispor_do_consumidor.pdf).

## E1 nas operadoras convencionais

Nenhuma das três publica preço de PRI ou SIP trunk; é por proposta comercial. Não encontrei confirmação de que ainda vendam PRI novo.

| Operadora | O que pedir | Preço público |
|---|---|---|
| MEO | SIP Trunk (existe [manual do "Global Connect SIP Trunk"](https://conteudos.meo.pt/empresarial/Documentos/Manuais/202012GlobalConnectSIPTunk_Manualdeutilizacao_PortalSelfCare.pdf), de 2020) | não |
| Vodafone | SIP Trunk ([guia técnico](https://wiki.unify.com/images/e/e1/OSBiz-SIP-Trunk-Configuration-Vodafone-Portugal.pdf)) | não |
| NOS | SIP trunk; o site mostra Central Pro e Unified Communications | não |

A rede de cobre, que sustenta o RDSI, [está a ser desligada](https://skipcall.io/pt/blog/fim-rede-cobre-empresas) (fonte: blog de fornecedor).

## SIP trunk e números

| Fornecedor | O quê | Preço |
|---|---|---|
| [Let's Call](https://letscall.pt/linhas-sip/) | 4 canais + 1 número | 29,90 €/mês |
| Let's Call | **10 canais** + 1 número, 10.000 min fixos e 500 min móveis | **59,90 €/mês** |
| Let's Call | mais de 10 canais | sob proposta |
| [United World Telecom](https://www.unitedworldtelecom.com/services/sip-trunking/portugal-sip-trunking/) | 10 canais + número local | US$ 37,95/mês |
| [Zadarma](https://zadarma.com/en/tariffs/numbers/portugal) | número nacional (prefixo 30), 3 chamadas simultâneas | cerca de 3,20 €/mês |
| [CommPeak](https://www.commpeak.com/pricing) | número (preço global "a partir de") | US$ 2/mês |

## Linha 800 e 808

[Let's Call](https://letscall.pt/numeracao-especial/): ativação 35 €, mensalidade 10 €.

| | Empresa paga (fixo / móvel) | Cliente paga |
|---|---|---|
| 800 | 0,05 € / **0,25 €** por min | nada |
| 808 | 0,03 € / 0,20 € por min | 0,026 €/min |

## Callback: é viável?

**Sim, como complemento**, desde que a chamada saia com **número da UE/EEE**. Sem isso, ligar para telemóvel custa cerca de 10 vezes mais.

Preço para ligar a telemóvel português:

| Fornecedor | Com número da UE | Sem número da UE |
|---|---|---|
| [Zadarma](https://zadarma.com/en/tariffs/calls/portugal/) (confirmar: tabela pouco clara) | 0,048 a 0,057 €/min | 0,33 a 0,50 €/min |
| [Twilio](https://www.twilio.com/en-us/voice/pricing/pt) | US$ 0,0495/min | US$ 0,495/min |
| **CommPeak** | **não publica para Portugal** (só "desde US$ 0,0009/min" global) | pedir cotação |

Custo por dia, com 800 chamadas de 5 min, todas de telemóvel (pior caso):

| Modelo | Conta | Por dia |
|---|---|---|
| **Geográfico** | recebimento sem custo por minuto | **0 €** + mensalidade |
| Geográfico + callback para 10% | 80 x 5 min x 0,05 € | **20 €** |
| Callback para todos | 4.000 min x 0,05 € | 200 € |
| Linha 800 | 4.000 min x 0,25 € | **1.000 €** |

Callback para todos sai mais barato que o 800, mas perde para o geográfico, em que o cliente com pacote de minutos normalmente também não paga extra.

## Pedir à CommPeak e às operadoras

- Preço por minuto para móvel PT (MEO, NOS, Vodafone), com origem em número português
- Incremento de cobrança (1/1, 30/6 ou 60/60 segundos)
- Número 21/22: mensalidade, canais incluídos, minuto recebido
- 30 canais, com expansão para 60+, e se suporta TLS/SRTP
- Contrato de tratamento de dados (RGPD, art. 28) e onde os dados ficam
