# SouzaX Finanças

Controle de finanças pessoais: ganhos, gastos, investimentos e relatórios, com tema claro e escuro e versão para celular.

![Visão geral](docs/prints/02-visao-geral.png)

## Como rodar

Requer PHP 8+.

```bash
php -S localhost:8000
```

Acesse `http://localhost:8000`. Os dados ficam salvos no navegador (localStorage).

## Estrutura

```
index.php            monta a página com include
includes/
  config.php         título e versionamento de CSS/JS
  layout/            head, carregamento, menu, topo, tab bar, toast
  modais/            confirmação e boas-vindas
assets/
  css/  js/          estilo e lógica da aplicação
  brand/  lottie/    logos e animações
docs/prints/         imagens deste README
```

## Telas

| Visão geral | Lançamentos |
|---|---|
| ![](docs/prints/03-visao-geral-graficos.png) | ![](docs/prints/05-lancamentos.png) |
| **Novo lançamento** | **Lançamento salvo** |
| ![](docs/prints/06-novo-lancamento.png) | ![](docs/prints/07-lancamento-salvo.png) |
| **Investimentos** | **Novo investimento** |
| ![](docs/prints/08-investimentos.png) | ![](docs/prints/09-novo-investimento.png) |
| **Relatórios** | **Ajustes** |
| ![](docs/prints/10-relatorios.png) | ![](docs/prints/11-ajustes.png) |
| **Alertas** | **Boas-vindas** |
| ![](docs/prints/04-alertas.png) | ![](docs/prints/14-boas-vindas.png) |

### Menu

Fixo com o pino ou automático: abre ao passar o mouse.

| Recolhido | Aberto pelo mouse |
|---|---|
| ![](docs/prints/12-menu-recolhido.png) | ![](docs/prints/13-menu-aberto-mouse.png) |

### Tema claro

| Visão geral | Lançamentos |
|---|---|
| ![](docs/prints/15-claro-visao-geral.png) | ![](docs/prints/16-claro-lancamentos.png) |
| **Novo lançamento** | **Investimentos** |
| ![](docs/prints/17-claro-novo-lancamento.png) | ![](docs/prints/18-claro-investimentos.png) |
| **Relatórios** | **Carregamento** |
| ![](docs/prints/19-claro-relatorios.png) | ![](docs/prints/01-carregamento.png) |

### Celular

| Visão geral | Menu | Lançamentos | Novo lançamento | Tema claro |
|---|---|---|---|---|
| ![](docs/prints/20-mobile-visao-geral.png) | ![](docs/prints/21-mobile-menu.png) | ![](docs/prints/22-mobile-lancamentos.png) | ![](docs/prints/23-mobile-novo-lancamento.png) | ![](docs/prints/24-mobile-claro.png) |

## Créditos

Ícones [Lordicon](https://lordicon.com) · Ilustrações [LottieFiles](https://lottiefiles.com) · Teddy [Rive](https://rive.app) (CC BY 4.0)

---

Desenvolvido por **Marcos Souza (SouzaX)** · [github.com/Souzax007](https://github.com/Souzax007)
