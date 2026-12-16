# Conta Turno — Landing Page Oficial

Landing page oficial do aplicativo **Conta Turno**, hospedada em [contaturno.artcoder.com.br](https://contaturno.artcoder.com.br) via Cloudflare Pages.

O **Conta Turno** é o auditor de bolso do trabalhador brasileiro: controle de ponto 100% offline-first, cálculo CLT preciso (Art. 58, adicional noturno com hora reduzida de 52m30s), radar de folgas adiadas por convenção coletiva, simulador da transição da escala 6x1 para 5x2 (`44h → 42h → 40h`) e exportação de Espelho de Ponto em PDF.

---

## Stack

- **HTML5 Semântico** (mobile-first, sem framework pesado)
- **Tailwind CSS v4** (`@tailwindcss/cli`) compilado e minificado em `assets/css/styles.css`
- **JavaScript Vanilla** (`assets/js/app.js`) para o Simulador "Fim da 6x1" (`Intl.NumberFormat('pt-BR')`), cronômetro do Hero, menu mobile e CTAs da loja

---

## Estrutura do Projeto

```text
contaturno_lp/
├── index.html              # Landing page principal (/)
├── privacy/
│   └── index.html          # Política de Privacidade (/privacy)
├── terms/
│   └── index.html          # Termos de Uso (/terms)
├── src/
│   └── input.css           # Entrypoint e tokens do Tailwind CSS v4
├── assets/
│   ├── css/
│   │   └── styles.css      # CSS compilado e minificado (gerado pelo CLI)
│   ├── js/
│   │   └── app.js          # Lógica interativa e simulador CLT
│   └── images/
│       ├── logo_box.png    # Favicon / ícone com fundo
│       └── logo_wo_bg.png  # Logo sem fundo (navbar e footer)
└── package.json
```

---

## Desenvolvimento Local

Pré-requisito: **Node.js** instalado.

1. Instale as dependências de build:
   ```bash
   npm install
   ```

2. Inicie o Tailwind CSS em modo watch durante a edição:
   ```bash
   npm run dev
   ```

3. Gere o bundle CSS minificado para produção:
   ```bash
   npm run build
   ```

Para visualizar o site localmente, sirva a raiz do projeto com qualquer servidor estático (ex.: `npx serve .` ou extensão Live Server).

---

## Publicação na Google Play

Enquanto o aplicativo estiver em pré-lançamento, a constante `GOOGLE_PLAY_URL` em [assets/js/app.js](assets/js/app.js) permanece vazia (`''`), exibindo um aviso discreto ao clicar nos botões de download.

Assim que o app for publicado na Google Play, basta preencher a URL oficial:

```js
const GOOGLE_PLAY_URL = 'https://play.google.com/store/apps/details?id=...';
```

Todos os botões marcados com `data-play-cta` passarão a apontar diretamente para a loja.

---

## SEO & GA4 via Google Tag Manager (`GTM-KRFDZB9X`)

- **SEO Técnico:** `robots.txt`, `sitemap.xml`, `canonical`, Open Graph (`og-image.png` `1200x630`), Twitter Cards e dados estruturados JSON-LD (`WebSite`, `SoftwareApplication`, `FAQPage`).
- **LGPD & Consent Mode v2:** O banner de consentimento persiste a escolha em `localStorage` (`ct_consent`) e atualiza `analytics_storage` (`granted` / `denied`) via `gtag('consent', 'update', ...)`.
- **Eventos no `dataLayer` (sem PII):**
  - `cta_google_play_click` (`cta_location`, `store_live`)
  - `cta_simulator_scroll` (`cta_location`)
  - `simulator_preset_click` (`preset`, `current_divisor`, `target_divisor`)
  - `simulator_calculate` (`current_divisor`, `target_divisor`, `salary_bracket`) — debounced 800ms
  - `section_view` (`section_id`) — via `IntersectionObserver`
  - `faq_open` (`faq_question`)
  - `contact_click` (`link_url`)
  - `consent_update` (`consent_status`)

Para ativar no painel do GTM (`GTM-KRFDZB9X`): crie a tag **Google Tag (GA4)** com acionador **Initialization - All Pages** e uma tag **GA4 Event** usando acionador de **Evento Personalizado** (regex `^(cta_google_play_click|cta_simulator_scroll|simulator_preset_click|simulator_calculate|section_view|faq_open|contact_click)$`) enviando o nome `{{Event}}` e os parâmetros correspondentes como variáveis de camada de dados.

---

## Deploy no Cloudflare Pages

O projeto suporta duas formas de deploy no Cloudflare Pages:

### Opção 1 — Deploy direto da raiz (CSS já compilado)
Como o arquivo `assets/css/styles.css` já é gerado e versionado no repositório:
- **Build command:** *(deixe vazio)*
- **Build output directory:** `.`

### Opção 2 — Deploy com build automático no CI
Se preferir compilar o CSS a cada push no Cloudflare Pages:
- **Build command:** `npm run build`
- **Build output directory:** `.`

---

## Responsável

**ARTCODER SISTEMAS E TECNOLOGIA LTDA**  
CNPJ: `41.283.355/0001-12`  
R. Pedro Zagonel, 306, Novo Mundo, Curitiba - PR, CEP 81.050-110  
Contato: [contato@artcoder.com.br](mailto:contato@artcoder.com.br) • [artcoder.com.br](https://artcoder.com.br)
