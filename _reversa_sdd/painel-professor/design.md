# Painel do Professor, Design Técnico

## Interface
- `ProfessorDashboard({ documents, categories, folders, birthdays, schedules, events?, onRefresh, onOpenMessages, onOpenCalendar, onOpenBirthdays })` 🟢

## Fluxo Principal
1. Filtra `categories` por `selectedBimestre` e classifica em `pendingCategories` vs `deliveredCategories`. 🟢
2. Mantém listeners globais `open_my_activities_modal` e `open_diario_de_bordo_modal` para integração com calendário/matriz (`ProfessorDashboard.tsx:209-214`). 🟢
3. Polling de 20s verifica `diaryAlarmService.checkDueAlarms(schedules, localLogs)` e dispara `playDiaryAlarmChime` + `sendBrowserNotification`. 🟢

## Estado Interno
- `activeView` (`'todo' | 'files' | 'emergency' | 'certificates'`), `selectedBimestre` (`sessionStorage`), modais abertos e `wasUpToDateRef`. 🟢
