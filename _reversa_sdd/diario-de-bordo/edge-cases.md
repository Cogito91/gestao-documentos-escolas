# Diário de Bordo, Casos Extremos

- **EC-01 — Professor com múltiplos horários no mesmo dia na mesma turma:** A chave composta `${date}_${turma}_${period}` evita que um tempo sobrescreva outro (`teacherCalendarService.ts:51`). 🟢
- **EC-02 — Janela de disparo de fim de tempo:** `atEachPeriodEnd` verifica `nowMinutes >= endMins && nowMinutes <= endMins + 5` para tolerar o intervalo de 20s do polling (`diaryAlarmService.ts:228`). 🟢
