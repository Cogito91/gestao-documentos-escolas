# Fluxograma — Módulo `platform`

```mermaid
flowchart TD
    A[MainApp em App.tsx] --> B{simulationMode?}
    B -- Sim --> C[Carrega SIMULATED_* + localStorage]
    B -- Não --> D[Carrega dados reais via supabaseClient]
    A --> E[Intercepta popstate para fechar modais no Voltar]
    F[public/sw.js] --> G{Requisição HTML?}
    G -- Sim --> H[Network-first + fallback cache]
    G -- Não --> I[Cache-first + revalidação em background]
    J[GodModeOverlay] --> K[Captura tela/vídeo + Monitora novo deploy]
```
