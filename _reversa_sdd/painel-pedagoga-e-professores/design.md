# Painel da Pedagoga e Professores, Design Técnico

## Interface
- `PedagogaDashboard({ documents, teachers, categories, birthdays, onRefresh, onOpenMessagesWithTeacher, onOpenSettings, onOpenTeachers, onOpenCalendar, onOpenBirthdays })` 🟢
- `SettingsModal({ isOpen, onClose, categories, onRefresh })` 🟢
- `TeacherManagerModal({ isOpen, onClose, teachers, onRefresh, initialTeacher? })` 🟢
- `pedagogicalService`: `getCategories`, `createCategory`, `updateCategory`, `deleteCategory`, `getTeacherSchedules`, `addTeacherSchedule`, `deleteTeacherSchedule`, `getSchoolEvents`, `addSchoolEvent`. 🟢

## Fluxo Principal
1. `PedagogaDashboard` filtra `categories` e `documents` pelo `selectedBimestre` e calcula `inadimplentesList` e contadores. 🟢
2. Ao clicar em um documento enviado, abre `ReviewModal` para parecer; ao clicar em "Notificar", envia `deadline_warning` via `notificationService`. 🟢
3. `TeacherManagerModal` carrega `teacher_schedules` e `classroomService.fetchConfig().regents`, exibindo grade de 5 tempos por turno (`1..5`, `11..15`, `21..25`). 🟢

## Decisões de Design Identificadas
- Estado de aba (`pedagoga_active_tab`) e bimestre (`pedagoga_selected_bimestre`) persistidos em `sessionStorage` (`PedagogaDashboard.tsx:70,91`). 🟢
- Fallback de horários em `localStorage` (`local_teacher_schedules` e `sim_teacher_schedules_v1`) quando a tabela não existe ou está em simulação (`pedagogicalService.ts:108-140`). 🟢
