# Plataforma Supabase, PWA e Infraestrutura, Design Técnico

## Interface
- `supabase` (`supabaseClient.ts:10`): instância singleton `createClient`. 🟢
- `utils.ts`: `formatDeadlineLabel`, `encodeCategoryDescription`, `normalizeCategory`, `encodeDocumentDescription`, `encodeSpecialDocumentDescription`, `normalizeDocument`, `formatAbsenceDateLabel`. 🟢
- `GodModeOverlay` (`GodModeOverlay.tsx:27`): captura de tela (`modern-screenshot` / `html2canvas`), gravação de vídeo+áudio (`MediaRecorder`) e polling de deploy. 🟢

## Fluxo Principal
1. `MainApp` verifica `user` e `simulationMode`; carrega categorias, documentos, eventos, aniversários, notificações e horários. 🟢
2. Sincroniza `app_active_modal` com `sessionStorage` e `window.history.pushState`. 🟢
3. `sw.js` intercepta requisições `GET` da mesma origem para cache offline. 🟢
