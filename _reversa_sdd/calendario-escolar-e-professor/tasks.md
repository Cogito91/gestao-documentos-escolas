# Calendário Escolar e do Professor, Tarefas de Implementação

## Tarefas
- [ ] T-01, Implementar `teacherCalendarService` com cache `localStorage` e sync híbrido Supabase
  - Origem no legado: `src/services/teacherCalendarService.ts:54-210` | Critério de pronto: Mesclagem preserva `updatedAt` mais recente | Confiança: 🟢
- [ ] T-02, Implementar `SchoolCalendarModal` (visões anual/mensal/lista, FLIP popup, rich-text sanitizado)
  - Origem no legado: `src/components/calendar/SchoolCalendarModal.tsx:54-1169` | Critério de pronto: Eventos SEMED + escola exibidos sem clique acidental no scroll | Confiança: 🟢
- [ ] T-03, Implementar `TeacherCalendarModal` (caneta 2x, zoom/pinça/pan, modo Mês Inteiro, tabs view/add)
  - Origem no legado: `src/components/calendar/TeacherCalendarModal.tsx:41-1888` | Critério de pronto: Zoom/pinça não seleciona data; desenho persiste por mês | Confiança: 🟢

## Tarefas de Teste
- [ ] TT-01, Testar resolução de conflitos no `syncFromCloud`
- [ ] TT-02, Testar proteção contra abertura acidental de dia durante zoom/arrasto
