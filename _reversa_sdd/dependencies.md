# Dependências — `gestao-documentos-escolas`

**Gerenciador de pacotes:** `npm`
**Manifesto:** `package.json` (`gestao-escolar-pedagogica` v1.0.0, `"type": "module"`)

---

## 1. Dependências de Produção (`dependencies`)

| Pacote | Versão | Papel no sistema |
|---|---|---|
| `react` | `^18.3.1` | Biblioteca base de UI |
| `react-dom` | `^18.3.1` | Renderização DOM da aplicação React |
| `@supabase/supabase-js` | `^2.49.1` | Cliente Supabase (Auth, Postgres/RLS, Storage) |
| `lucide-react` | `^0.475.0` | Biblioteca de ícones da interface |
| `clsx` | `^2.1.1` | Composição condicional de classes CSS |
| `tailwind-merge` | `^3.0.1` | Resolução segura de conflitos de classes Tailwind |
| `html2canvas` | `^1.4.1` | Captura de tela no cliente (anotação/GodMode) |
| `modern-screenshot` | `^4.7.0` | Captura de tela de alta qualidade no cliente |
| `@capacitor/core` | `^8.6.2` | Runtime nativo Capacitor |
| `@capacitor/android` | `^8.6.2` | Suporte à plataforma Android via Capacitor |
| `@capacitor/cli` | `^8.6.2` | CLI do Capacitor para empacotamento mobile |

---

## 2. Dependências de Desenvolvimento (`devDependencies`)

| Pacote | Versão | Papel |
|---|---|---|
| `vite` | `^6.1.0` | Bundler e dev server |
| `@vitejs/plugin-react` | `^4.3.4` | Plugin React para Vite |
| `typescript` | `~5.7.2` | Compilador e checagem de tipos TypeScript |
| `tailwindcss` | `^3.4.17` | Framework CSS utilitário |
| `postcss` | `^8.5.2` | Processador CSS |
| `autoprefixer` | `^10.4.20` | Prefixos CSS automáticos |
| `@types/react` | `^18.3.18` | Tipagens TypeScript do React |
| `@types/react-dom` | `^18.3.5` | Tipagens TypeScript do ReactDOM |
| `@types/node` | `^22.13.4` | Tipagens TypeScript do Node.js |

---

## 3. Serviços Externos e Infraestrutura

- **Supabase:** Autenticação, banco PostgreSQL com RLS, Storage e triggers SQL.
- **GitHub Pages / Netlify:** Hospedagem estática configurada em `.github/workflows/deploy-pages.yml` e `netlify.toml`.
- **Browser APIs:** Service Worker (`public/sw.js`), Web Notifications (`src/lib/browserNotifications.ts`) e Web Speech / mídia para ditado/anotação.
