# Currículo e Disciplinas, Casos Extremos

- **EC-01 — Acesso direto via URL `?matriz=true`:** `PedagogaDashboard` e `ProfessorDashboard` abrem `CurriculumViewModal` automaticamente na inicialização (`PedagogaDashboard.tsx:66`, `ProfessorDashboard.tsx:114`). 🟢
- **EC-02 — Variações de acentuação em nomes de disciplinas no CSV:** `parseCurriculumCsv` normaliza variantes (`PORTUGUES` → `LÍNGUA PORTUGUESA`, `CIENCIAS` → `CIÊNCIAS`, etc.) (`parseCurriculum.ts:128-147`). 🟢
