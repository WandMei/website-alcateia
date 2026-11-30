<div align="center">
  <img src="public/assets/og-image.png" alt="Alcateia Tecnologia — IA e Automação para Empresas" width="100%" />

  # Alcateia Tecnologia — Website Institucional & B2B

  **Landing page de alta conversão e servidor Node.js para apresentação de soluções de Agentes de IA, Automação Inteligente e Landing Pages B2B.**

  [![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
  [![Node.js](https://img.shields.io/badge/Node.js-22_Alpine-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
  [![Docker](https://img.shields.io/badge/Docker-Multi--Stage-2496ED?style=flat-square&logo=docker&logoColor=white)](https://www.docker.com/)
  [![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)

  [🌐 Site em Produção](https://alcateiatecnologia.com/) · [🐛 Reportar Problema](https://github.com/WandMei/website-alcateia/issues)
</div>

---

## Sobre o Projeto

O **website-alcateia** é a aplicação web oficial da **Alcateia Tecnologia**, projetada com foco em performance, SEO técnico, design moderno (estilo Apple/SaaS B2B) e conversão de leads para atendimento via WhatsApp e webhook.

A aplicação combina um front-end estático ultrarrápido empacotado com **Vite + Tailwind CSS** e um servidor **Node.js HTTP nativo** (`server.js`) sem dependências externas de runtime, responsável por servir os assets compilados e expor o endpoint `POST /api/lead` com validação de payload e encaminhamento autenticado para webhook.

---

## Principais Funcionalidades

- **Interface B2B de Alta Conversão:** Seções de proposta de valor, abas interativas no Hero, comparativo de planos com alternância **Anual / Mensal** e modais legais (Política de Privacidade e Termos de Uso em conformidade com a LGPD).
- **Fluxo Inteligente de WhatsApp:** Pré-modal contextualizado com mensagem pré-preenchida por plano/CTA, opções para WhatsApp App ou Web e rastreamento de eventos no Google Analytics 4 (`gtag`).
- **Captura e Roteamento de Leads (`/api/lead`):**
  - Validação de campos obrigatórios e e-mail no backend (`api/lead.js`).
  - Persistência de parâmetros **UTM** (`utm_source`, `utm_medium`, `utm_campaign`) em `sessionStorage`.
  - Proteção anti-bot em camadas no front-end (honeypot + trava de tempo mínimo humano).
  - Encaminhamento seguro com header `X-Webhook-Secret` configurado via variáveis de ambiente.
- **Performance & SEO Técnico:**
  - Plugin customizado no `vite.config.js` para minificação de HTML e CSS inline no build.
  - Fontes self-hosted via `@fontsource` (`Plus Jakarta Sans`, `Montserrat`, `JetBrains Mono`).
  - Imagens otimizadas em `.webp` com fallback, metadados Open Graph / Twitter Cards, `sitemap.xml`, `robots.txt` e dados estruturados **JSON-LD**.
- **Pronto para Produção com Docker:** `Dockerfile` multi-stage baseado em `node:22-alpine` gerando uma imagem final enxuta.

---

## Tecnologias Utilizadas

- **Front-end:** HTML5, Vanilla JavaScript (ES Modules), [Tailwind CSS](https://tailwindcss.com/) (`@tailwindcss/forms`, `@tailwindcss/container-queries`), [Fontsource](https://fontsource.org/)
- **Build & Tooling:** [Vite](https://vitejs.dev/), PostCSS, Autoprefixer
- **Back-end / Runtime:** [Node.js](https://nodejs.org/) (módulos nativos `node:http`, `node:fs`, `node:path`)
- **Infraestrutura:** Docker (multi-stage build)

---

## Estrutura do Projeto

```text
website-alcateia/
├── api/
│   └── lead.js              # Handler POST /api/lead com validação e proxy de webhook
├── public/
│   ├── assets/              # Imagens otimizadas (.webp/.png), favicon e og-image
│   ├── robots.txt           # Diretivas de rastreamento para buscadores
│   └── sitemap.xml          # Mapa do site para indexação
├── src/
│   ├── styles/
│   │   └── main.css         # Diretivas Tailwind e estilos globais
│   ├── config.js            # Configurações centralizadas e mensagens de WhatsApp
│   ├── lead.js              # Captura de UTMs, validação anti-bot e envio de leads
│   └── main.js              # Interatividade da UI, modais e eventos GA4
├── .dockerignore
├── .env.example             # Modelo de variáveis de ambiente
├── .gitignore
├── Dockerfile               # Build multi-stage para produção
├── index.html               # Página principal com SEO e JSON-LD
├── package.json
├── postcss.config.js
├── server.js                # Servidor HTTP de produção (estáticos + /api/lead)
├── tailwind.config.js
└── vite.config.js           # Configuração Vite + plugin de minificação HTML
```

---

## Como Executar Localmente

### Pré-requisitos

- [Node.js](https://nodejs.org/) 20+ (recomendado v22)
- npm

### 1. Clonar o repositório e instalar dependências

```bash
git clone https://github.com/WandMei/website-alcateia.git
cd website-alcateia
npm install
```

### 2. Configurar variáveis de ambiente

Copie o arquivo de exemplo e preencha conforme necessário:

```bash
cp .env.example .env.local
```

Variáveis disponíveis:

| Variável | Escopo | Descrição |
| --- | --- | --- |
| `VITE_WEBHOOK_URL` | Front-end (build) | URL do webhook para disparo direto opcional |
| `VITE_WHATSAPP_NUMBER` | Front-end (build) | Número de WhatsApp no formato internacional (somente dígitos) |
| `VITE_LEAD_SOURCE` | Front-end (build) | Identificador de origem enviado no payload |
| `WEBHOOK_URL` | Servidor (`api/lead.js`) | URL de destino do webhook server-side |
| `WEBHOOK_SECRET` | Servidor (`api/lead.js`) | Segredo enviado no header `X-Webhook-Secret` |

### 3. Executar em desenvolvimento ou produção

```bash
# Servidor de desenvolvimento com hot reload (Vite)
npm run dev

# Gerar build de produção em dist/
npm run build

# Pré-visualizar build estático
npm run preview

# Iniciar servidor completo de produção (dist/ + POST /api/lead)
npm start
```

### Executando com Docker

```bash
docker build -t website-alcateia .
docker run -p 3000:3000 --env-file .env.local website-alcateia
```

A aplicação ficará disponível em `http://localhost:3000`.

---

## Licença

Este projeto está sob a licença **MIT**. Consulte o arquivo [LICENSE](LICENSE) para mais detalhes.

---

<div align="center">
  Desenvolvido por <a href="https://github.com/WandMei"><strong>Wanderson Meireles</strong></a> · Alcateia Tecnologia
</div>
