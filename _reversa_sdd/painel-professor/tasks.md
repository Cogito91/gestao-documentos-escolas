# Painel do Professor, Tarefas de Implementação

## Tarefas
- [ ] T-01, Implementar abas de entregas, filtro por bimestre e pastas personalizadas em `ProfessorDashboard`
  - Origem no legado: `src/components/dashboard/ProfessorDashboard.tsx:82-420` | Critério de pronto: Progresso calculado corretamente por bimestre | Confiança: 🟢
- [ ] T-02, Implementar gamificação sonora (Web Audio API) e polling de alarmes do diário (20s)
  - Origem no legado: `src/components/dashboard/ProfessorDashboard.tsx:218-365` | Critério de pronto: Acorde toca ao completar 100% e alarme dispara em aula não lançada | Confiança: 🟢

## Tarefas de Teste
- [ ] TT-01, Testar transição de progresso de <100% para 100% e ausência de disparo quando `totalCategories === 0`
