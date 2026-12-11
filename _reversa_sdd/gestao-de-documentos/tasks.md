# Gestão de Documentos, Tarefas de Implementação

## Pré-requisitos
- [ ] Bucket `school-documents` criado no Supabase Storage com políticas RLS (`fix_storage_and_profiles_rls.sql`).
- [ ] Tabelas `documents`, `document_categories` e `custom_folders` criadas.

## Tarefas
- [ ] T-01, Implementar `storageService` com sanitização de arquivo e Signed URLs
  - Origem no legado: `src/services/storageService.ts:5-66`
  - Critério de pronto: Upload funciona para usuário real e retorna ObjectURL em simulação
  - Confiança: 🟢
- [ ] T-02, Implementar `documentService` (CRUD + `reviewDocument` + `createFolder`)
  - Origem no legado: `src/services/documentService.ts:5-270`
  - Critério de pronto: Joins retornam normalizados via `normalizeDocument`
  - Confiança: 🟢
- [ ] T-03, Construir `UploadModal` com validação de extensão/10 MB, evidências e rascunho em `sessionStorage`
  - Origem no legado: `src/components/documents/UploadModal.tsx:35-465`
  - Critério de pronto: Bloqueia formatos inválidos, >10 MB e ausência de evidências quando exigido
  - Confiança: 🟢
- [ ] T-04, Construir `ReviewModal`, `SpecialDocumentModal`, `OccurrenceModal` e `DocumentThumbnail`
  - Origem no legado: `src/components/documents/`
  - Critério de pronto: Fluxos de aprovação, devolução, emergencial, atestado e ocorrência operacionais
  - Confiança: 🟢

## Tarefas de Teste
- [ ] TT-01, Testar upload regular + revisão com aprovação e devolução
- [ ] TT-02, Testar rejeição de arquivo > 10 MB e devolução sem parecer
