# Calendário Escolar e do Professor, Design Técnico

## Interface
- `teacherCalendarService`: `getLocalData()`, `saveLocalData()`, `syncFromCloud()`, `saveDailyLogs()`, `saveToCloud()`. 🟢
- `SchoolCalendarModal({ isOpen, onClose, events, onRefresh, canEdit? })` 🟢
- `TeacherCalendarModal({ isOpen, onClose, pendingCategories, schoolEvents, schedules?, teacherDiscipline?, onOpenUploadForCategory? })` 🟢

## Fluxo Principal
1. `SchoolCalendarModal` agrupa `events` por `event_date` em `eventsByDate` e anima abertura do dia com efeito FLIP (`openDayPopup`/`closeDayPopup`). 🟢
2. `TeacherCalendarModal` carrega cache local imediato e dispara `syncFromCloud()` em segundo plano; renderiza canvas `2x` (`teacher_calendar_doodle_${year}_${month}`) sobre a grade mensal. 🟢
3. `saveToCloud()` grava em `localStorage`, faz `upsert` de `dailyLogs` em `teacher_daily_logs` e envia snapshot JSON em `messages` com `<!--TEACHER_CALENDAR_SYNC_v1-->`. 🟢

## Decisões de Design Identificadas
- Sanitização de HTML no `SchoolCalendarModal` remove tags `<script>` e atributos `on*` antes de `dangerouslySetInnerHTML` (`SchoolCalendarModal.tsx:104-107`). 🟢
