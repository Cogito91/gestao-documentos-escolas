# Diário de Bordo, Tarefas de Implementação

## Tarefas
- [ ] T-01, Implementar `diaryAlarmService` (config local, controle diário de disparos, 5 toques Web Audio)
  - Origem no legado: `src/services/diaryAlarmService.ts:168-300` | Critério de pronto: Dispara 1x/dia apenas se houver aula não lançada | Confiança: 🟢
- [ ] T-02, Implementar `DiarioDeBordoModal` (calendário mês/semana, editor de aula, histórico e picker da matriz)
  - Origem no legado: `src/components/diary/DiarioDeBordoModal.tsx:166-3512` | Critério de pronto: Criar, editar e excluir registros funcionando | Confiança: 🟢

## Tarefas de Teste
- [ ] TT-01, Testar `checkDueAlarms` com aulas pendentes vs aulas já lançadas
