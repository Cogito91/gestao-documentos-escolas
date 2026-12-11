# Painel do Professor, Casos Extremos

- **EC-01 — Navegador bloqueia autoplay do `AudioContext`:** O bloco `try/catch` em `ProfessorDashboard.tsx:332-361` ignora silenciosamente sem quebrar a UI. 🟢
- **EC-02 — Troca de bimestre:** `handleSelectBimestre` reseta `wasUpToDateRef.current = null` para evitar falso disparo de celebração ao navegar entre bimestres já concluídos (`ProfessorDashboard.tsx:147-151`). 🟢
