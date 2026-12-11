# Diagrama C4 — Containers (Nível 2)

```mermaid
flowchart TB
    subgraph Client["Dispositivo do Usuário (Browser / PWA / Capacitor Android)"]
        SPA["⚛️ React 18 SPA (Vite)\nDashboards, Modais, Services"]
        SW["⚙️ Service Worker (public/sw.js)\nCache Offline-First"]
        Local["💾 Web Storage\n(localStorage + sessionStorage)"]
    end

    subgraph Cloud["Supabase Cloud"]
        Auth["🔐 Supabase Auth\n(JWT + Triggers)"]
        DB["🗄️ PostgreSQL + RLS\n(11 tabelas + 2 RPCs)"]
        Storage["📦 Supabase Storage\n(Bucket school-documents)"]
    end

    SPA <--> Local
    SPA <--> SW
    SPA -- "HTTPS / JWT" --> Auth
    SPA -- "PostgREST / RPC" --> DB
    SPA -- "Signed URLs / Upload" --> Storage
```
