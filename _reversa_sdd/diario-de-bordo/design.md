# Diário de Bordo, Design Técnico

## Interface
- `DiarioDeBordoModal({ isOpen, onClose, schedules, teacherDiscipline? })` 🟢
- `diaryAlarmService`: `getConfig()`, `saveConfig(config)`, `checkDueAlarms(schedules, dailyLogs, now?)`, `playDiaryAlarmChime(soundType)`. 🟢

## Fluxo Principal
1. `DiarioDeBordoModal` carrega `dailyLogs` via `teacherCalendarService` e cruza com `schedules` do dia da semana (`DayClassSlot`). 🟢
2. Ao abrir um slot, carrega registro existente ou inicializa formulário com opção de importar tópicos da Matriz Curricular (`isMatrixPickerOpen`) ou copiar aula anterior. 🟢
3. Ao salvar/excluir, chama `teacherCalendarService.saveDailyLogs()`. 🟢

## Decisões de Design Identificadas
- Síntese de 5 toques sonoros (`suave`, `escola`, `alegre`, `despertador`, `zen`) diretamente via `AudioContext` sem depender de arquivos `.mp3` externos (`diaryAlarmService.ts:89-166`). 🟢
