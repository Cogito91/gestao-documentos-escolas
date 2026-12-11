# Painel da Pedagoga e Professores, Casos Extremos

- **EC-01 — Coluna `bimestre` ausente em `document_categories`:** `pedagogicalService.createCategory` e `updateCategory` capturam o erro e repetem sem a coluna `bimestre`, mantendo `[BIMESTRE:...]` em `description` (`pedagogicalService.ts:31-40,72-90`). 🟢
- **EC-02 — Professor sem entregas regulares no bimestre:** Entra em `inadimplentesList` com todas as `bimestreCategories` listadas como pendentes (`PedagogaDashboard.tsx:142-153`). 🟢
- **EC-03 — Turno `'Integral'` removido da UI:** Mantido apenas no dicionário `SHIFT_PERIODS` por compatibilidade com registros antigos (`TeacherManagerModal.tsx:264-270`, commit `1d0fc1b`). 🟢
