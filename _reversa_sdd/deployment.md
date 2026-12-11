# Infraestrutura e Deployment — `gestao-documentos-escolas`

**Fontes:** [`.github/workflows/deploy-pages.yml`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/.github/workflows/deploy-pages.yml), [`netlify.toml`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/netlify.toml), `package.json`. 🟢

```mermaid
flowchart LR
    Dev["Código-fonte (GitHub)"] --> GH["GitHub Actions\n(deploy-pages.yml)"]
    Dev --> Netlify["Netlify\n(netlify.toml)"]
    Dev --> Cap["Capacitor CLI\n(Android APK)"]
    GH --> Pages["🌐 GitHub Pages\n(SPA estática + sw.js)"]
    Netlify --> NetCDN["🌐 Netlify CDN\n(SPA estática + sw.js)"]
    Pages & NetCDN & Cap --> Supa["☁️ Supabase Cloud\n(Auth + Postgres + Storage)"]
```

- **Build:** `npm run build` (`vite build` → pasta `dist/`). 🟢
- **Variáveis de ambiente:** `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (com fallback em `supabaseClient.ts`). 🟢
- **Auto-atualização em produção:** `GodModeOverlay` verifica periodicamente o script principal no HTML publicado para avisar com som e recarregar quando um novo deploy entra no ar. 🟢
