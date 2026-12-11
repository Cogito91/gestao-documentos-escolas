# Plataforma Supabase, PWA e Infraestrutura, Tarefas de Implementação

## Tarefas
- [ ] T-01, Configurar `supabaseClient` e utilitários de serialização em `utils.ts`
  - Origem no legado: `src/lib/supabaseClient.ts`, `src/lib/utils.ts` | Critério de pronto: Encode/decode de tags preserva texto original | Confiança: 🟢
- [ ] T-02, Implementar `MainApp` (`App.tsx`) com orquestração de dados, preview mobile e `popstate`
  - Origem no legado: `src/App.tsx:44-609` | Critério de pronto: Alternância entre modo real e simulação funciona sem vazamento de estado | Confiança: 🟢
- [ ] T-03, Configurar `public/sw.js`, `manifest.webmanifest` e `GodModeOverlay`
  - Origem no legado: `public/sw.js`, `src/components/dev/GodModeOverlay.tsx` | Critério de pronto: Cache PWA e detecção de deploy operacionais | Confiança: 🟢

## Tarefas de Teste
- [ ] TT-01, Testar round-trip de `encodeSpecialDocumentDescription` + `normalizeDocument`
- [ ] TT-02, Testar `normalizeCategory` com e sem tags `[BIMESTRE:]` e `[EXIGE_EVIDENCIA]`
