# Painel da Pedagoga e Professores, Tarefas de Implementação

## Tarefas
- [ ] T-01, Implementar `pedagogicalService` (categorias com fallback sem `bimestre`, horários e eventos SEMED)
  - Origem no legado: `src/services/pedagogicalService.ts:12-358` | Critério de pronto: CRUD funciona no Supabase e em fallback local | Confiança: 🟢
- [ ] T-02, Implementar `PedagogaDashboard` (5 abas, cards-filtro, inadimplentes, aprovação de docentes)
  - Origem no legado: `src/components/dashboard/PedagogaDashboard.tsx:51-1336` | Critério de pronto: Matriz, filtros e revisão integrados | Confiança: 🟢
- [ ] T-03, Implementar `SettingsModal` (código de convite + categorias por bimestre + evento automático)
  - Origem no legado: `src/components/pedagoga/SettingsModal.tsx:15-515` | Critério de pronto: Código de convite e categorias atualizam sem erro | Confiança: 🟢
- [ ] T-04, Implementar `TeacherManagerModal` (edição de perfil, turnos, grade horária e popup de regência)
  - Origem no legado: `src/components/pedagoga/TeacherManagerModal.tsx:41-1160` | Critério de pronto: Grade horária salva por turno e destaca turma regente com ⭐ | Confiança: 🟢

## Tarefas de Teste
- [ ] TT-01, Testar cálculo de `inadimplentesList` ao alternar bimestres
- [ ] TT-02, Testar criação de categoria gerando evento no calendário escolar
