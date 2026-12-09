# SouzaX Finanças

Finanças pessoais com os dados reais do seu banco, lidos pelo [MeuPluggy](https://meu.pluggy.ai) (Open Finance): saldo, fatura do cartão, onde você mais gasta, gastos fixos e simulador de dívidas. Tema claro e escuro, versão para celular.

![Visão geral](docs/prints/02-visao-geral.png)

## O que tem

- **Visão geral**: saldo de hoje, ganhos, gastos, fatura do cartão e ranking de onde o dinheiro vai.
- **Lançamentos**: extrato da conta e do cartão, com busca e filtros.
- **Gastos fixos**: contas que se repetem todo mês e parcelas que ainda vão cair.
- **Dívidas**: quanto você deve, "pagar agora" (quanto fica devendo) e simulação mês a mês.
- **Investimentos** e **Relatórios**.

Só leitura: a aplicação não movimenta dinheiro. Os dados do banco não ficam salvos no navegador.

## Instalação

### 1. Requisitos

- PHP 8.1 ou mais novo, com `openssl` (recomendado também `curl` e `mbstring`)
- Conta no [MeuPluggy](https://meu.pluggy.ai) com o banco conectado e uma aplicação no [dashboard da Pluggy](https://dashboard.pluggy.ai)
- MySQL/MariaDB (opcional, ver passo 5)

### 2. Baixar

```bash
git clone https://github.com/Souzax007/Finan-a.git
cd Finan-a
```

### 3. Credenciais da Pluggy

```bash
cp config/segredos.exemplo.php config/segredos.php
```

Em `config/segredos.php` preencha:

- `client_id` e `client_secret`: dashboard.pluggy.ai → Aplicações → sua aplicação
- `items`: o Item ID de cada banco (meu.pluggy.ai → banco conectado → ⋮ → Copiar Item ID)

`config/segredos.php` está no `.gitignore`: nunca suba esse arquivo.

### 4. Senha de entrada

```bash
php config/criar-senha.php
```

Grava só o hash da senha em `config/acesso.php` (também fora do git). Rode de novo para trocar a senha.

### 5. Banco de dados (opcional)

O script [`docs/banco-de-dados.sql`](docs/banco-de-dados.sql) cria o banco `souzax_financas`, o usuário `souzax_app` (só lê e grava, sem apagar tabelas) e as tabelas `usuarios`, `tentativas_login` e `acessos`. Troque a senha de exemplo antes de rodar:

```bash
mysql -u root -p < docs/banco-de-dados.sql
```

Depois coloque host, usuário e senha no bloco `banco_dados` de `config/segredos.php`.

### 6. Rodar

Local:

```bash
php -S localhost:8000
```

Acesse `http://localhost:8000` e entre com a senha do passo 4.

Em servidor, use HTTPS e bloqueie o acesso direto às pastas internas. No Apache os `.htaccess` já fazem isso; no **nginx**, que ignora `.htaccess`, adicione:

```nginx
location ~ /(config|includes)/ { deny all; return 404; }
location ~ /\.(git|ht) { deny all; return 404; }
```

## Segurança

- Entrada com senha (hash `password_hash`), bloqueio por 15 min após 5 erros, sessão encerrada após 30 min parado
- Cookie de sessão `HttpOnly`, `SameSite=Strict` e `Secure` no HTTPS; token CSRF no login e na saída
- Cabeçalhos contra clickjacking e cache; credenciais da Pluggy só no servidor
- Dados do banco só na sessão do servidor, por 10 min

## Estrutura

```
index.php, login.php, sair.php
api/banco.php        dados do banco em JSON (exige login)
config/              segredos e senha (fora do git), modelo e script de senha
includes/
  pluggy.php         cliente da API da Pluggy e conversão dos dados
  seguranca.php      sessão, login, CSRF, bloqueio de tentativas
  layout/  modais/   partes da página
assets/              CSS, JS, logos e animações
docs/                banco-de-dados.sql e prints
```

## Telas

| Visão geral | Lançamentos |
|---|---|
| ![](docs/prints/03-visao-geral-graficos.png) | ![](docs/prints/05-lancamentos.png) |
| **Investimentos** | **Relatórios** |
| ![](docs/prints/08-investimentos.png) | ![](docs/prints/10-relatorios.png) |
| **Alertas** | **Ajustes** |
| ![](docs/prints/04-alertas.png) | ![](docs/prints/11-ajustes.png) |

| Tema claro | Celular |
|---|---|
| ![](docs/prints/15-claro-visao-geral.png) | ![](docs/prints/20-mobile-visao-geral.png) |

Os prints usam dados de exemplo.

## Créditos

Dados bancários [Pluggy](https://pluggy.ai) · Ícones [Lordicon](https://lordicon.com) · Ilustrações [LottieFiles](https://lottiefiles.com)

---

Desenvolvido por **Marcos Souza (SouzaX)** · [github.com/Souzax007](https://github.com/Souzax007)
