# Como instalar na outra máquina

Para Ubuntu ou Debian. Não precisa de SSH: faça tudo no terminal da própria máquina.

## 1. Instalar Docker, Git e GitHub CLI

```bash
sudo apt update && sudo apt install -y git curl gh
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER
```

**Termine a sessão e entre de novo** (ou reinicie), senão o Docker dá "permission denied". Confirme:

```bash
docker run --rm hello-world
```

Se o Docker já existir na máquina, pule a linha do `curl`.

## 2. Baixar o projeto

O repositório é privado, então é preciso entrar no GitHub:

```bash
gh auth login        # GitHub.com > HTTPS > Login with a web browser
gh repo clone patrickcmartins/voip-atendimento-poc
cd voip-atendimento-poc
```

## 3. Subir

```bash
./instalar.sh
```

Cria as senhas, constrói as imagens (alguns minutos na primeira vez) e mostra o endereço e a senha do painel.

## 4. Conferir

```bash
docker compose ps       # 10 containers "Up"
./testar.sh chamada     # deve terminar em PASSOU
./demo.sh               # 60 chamadas simuladas, para ver o painel mexer
```

Abra **http://localhost:8088**.

## 5. IA por telefone (opcional)

Precisa do Claude Code com sessão iniciada e de cerca de 2 GB livres:

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
curl -fsSL https://claude.ai/install.sh | bash
claude               # entre na conta uma vez e saia com /exit
./instalar-ia.sh     # mostra os dados da conta SIP e deixa a IA ligada
```

No Zoiper, crie a conta SIP com os dados mostrados (UDP, mesmo Wi-Fi) e ligue para **211234567**. Use fones. O número 211234500 vai direto para a fila, sem IA.

**Se o Zoiper não registar ou a IA não atender**, pode ser a firewall da máquina. Com ufw:

```bash
sudo ufw allow from 172.30.0.0/24 to any port 9092 proto tcp
```

Numa rede de empresa, o Wi-Fi pode bloquear a conversa entre aparelhos; nesse caso fale com quem gere a rede.

> Confirme com a empresa antes de usar: o texto das chamadas vai para o Claude. Use só dados fictícios. A conta pessoal do Claude serve para testar; para clientes reais, use a API.

## Demonstrar a alta disponibilidade

Com `./demo.sh` rodando num terminal e o painel aberto:

```bash
docker kill voip-asterisk1     # o painel acusa a falha, as chamadas novas seguem
docker start voip-asterisk1    # volta sozinho
```

`./testar.sh failover` faz isso com os três componentes e mede o tempo.

## Dia a dia

| Quero | Comando |
|---|---|
| Ver a senha do painel | `grep PAINEL_SENHA .env` |
| Parar tudo | `docker compose down` |
| Atualizar | `git pull && ./instalar.sh` |
| Ver erros | `docker compose logs --tail 50` |
| Apagar tudo, **incluindo o histórico** | `docker compose down -v` |

## Abrir o painel em outros PCs da rede

No `.env`, mude para `PAINEL_BIND=0.0.0.0` e rode `./instalar.sh`. O acesso é HTTP sem criptografia: use só em rede de confiança.

## Problemas comuns

| Sintoma | Solução |
|---|---|
| `permission denied ... docker.sock` | Faltou sair e entrar na sessão (passo 1) |
| `port is already allocated` | Outra coisa usa a porta 8088. Mude o primeiro `8088` em `docker-compose.yml` |
| `Pool overlaps` | A rede 172.30.0.0/24 já está em uso nessa máquina |
| Painel recusa a senha | Confira o `.env`; após 10 erros, espere 5 minutos |
