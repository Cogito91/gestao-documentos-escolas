# Gestão de Documentos, Casos Extremos (Edge Cases)

- **EC-01 — Arquivo acima de 10 MB ou extensão não suportada:** Rejeitado imediatamente no `handleMainFileChange` com limpeza do input (`UploadModal.tsx:122-134`). 🟢
- **EC-02 — PDF em navegador mobile que bloqueia `<iframe>`:** `ReviewModal` oculta o `iframe` em `< sm` e exibe card dedicado de toque para abrir o PDF externamente (`ReviewModal.tsx:184-210`). 🟢
- **EC-03 — Falha de notificação após salvar revisão:** O `try/catch` interno no `ReviewModal` registra `console.warn` mas mantém a revisão concluída (`ReviewModal.tsx:59-68`). 🟢
- **EC-04 — Erro ao gerar Signed URL no Storage:** `storageService` faz fallback automático para `getPublicUrl(filePath)` (`storageService.ts:34-39`). 🟢
