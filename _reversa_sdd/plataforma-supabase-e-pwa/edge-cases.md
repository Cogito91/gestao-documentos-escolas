# Plataforma Supabase, PWA e Infraestrutura, Casos Extremos

- **EC-01 — JSON malformado em `[TIPO_ESPECIAL:...]` ou `[EVIDENCIAS:...]`:** `normalizeDocument` envolve `JSON.parse` em `try/catch`, removendo a tag quebrada sem quebrar a renderização do documento (`utils.ts:157-174`). 🟢
- **EC-02 — Navegador bloqueia som de novo deploy:** `playDeployChime` desbloqueia o `AudioContext` no primeiro `pointerdown` e silencia erros de autoplay (`GodModeOverlay.tsx:50-97`). 🟢
