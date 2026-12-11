# Code / Spec Matrix — `gestao-documentos-escolas`

| Arquivo do legado | Unit correspondente | Cobertura |
|---|---|---|
| `src/contexts/AuthContext.tsx` | `autenticacao-e-aprovacao/` | 🟢 |
| `src/services/authService.ts` | `autenticacao-e-aprovacao/` | 🟢 |
| `src/components/auth/AuthModal.tsx` | `autenticacao-e-aprovacao/` | 🟢 |
| `src/components/auth/PendingApprovalScreen.tsx` | `autenticacao-e-aprovacao/` | 🟢 |
| `src/services/documentService.ts` | `gestao-de-documentos/` | 🟢 |
| `src/services/storageService.ts` | `gestao-de-documentos/` | 🟢 |
| `src/components/documents/*` (5 arquivos) | `gestao-de-documentos/` | 🟢 |
| `src/components/dashboard/PedagogaDashboard.tsx` | `painel-pedagoga-e-professores/` | 🟢 |
| `src/components/pedagoga/*` (2 arquivos) | `painel-pedagoga-e-professores/` | 🟢 |
| `src/services/pedagogicalService.ts` | `painel-pedagoga-e-professores/` | 🟢 |
| `src/components/dashboard/ProfessorDashboard.tsx` | `painel-professor/` | 🟢 |
| `src/services/teacherCalendarService.ts` | `calendario-escolar-e-professor/` | 🟢 |
| `src/components/calendar/*` (2 arquivos) | `calendario-escolar-e-professor/` | 🟢 |
| `src/data/semedCalendar2026.ts` | `calendario-escolar-e-professor/` | 🟢 |
| `src/components/diary/DiarioDeBordoModal.tsx` | `diario-de-bordo/` | 🟢 |
| `src/services/diaryAlarmService.ts` | `diario-de-bordo/` | 🟢 |
| `src/data/parseCurriculum.ts`, `curriculumData.ts`, `curriculumByDiscipline.json`, `rawCurriculumCsv.ts` | `curriculo-e-disciplinas/` | 🟢 |
| `src/components/curriculum/CurriculumViewModal.tsx` | `curriculo-e-disciplinas/` | 🟢 |
| `src/services/classroomService.ts` | `mapeamento-de-salas/` | 🟢 |
| `src/components/classroom/ClassroomMappingModal.tsx` | `mapeamento-de-salas/` | 🟢 |
| `src/services/messageService.ts`, `notificationService.ts`, `src/lib/browserNotifications.ts` | `mensagens-notificacoes-aniversarios/` | 🟢 |
| `src/components/messages/*`, `src/components/birthdays/BirthdaysModal.tsx` | `mensagens-notificacoes-aniversarios/` | 🟢 |
| `src/App.tsx`, `src/main.tsx`, `src/lib/supabaseClient.ts`, `src/lib/utils.ts`, `src/types/database.types.ts` | `plataforma-supabase-e-pwa/` | 🟢 |
| `src/components/layout/Navbar.tsx`, `src/components/common/*`, `src/components/dev/GodModeOverlay.tsx`, `public/sw.js` | `plataforma-supabase-e-pwa/` | 🟢 |
| `*.sql` (8 scripts DDL/RLS) | `database/` (transversal) | 🟢 |
| `scripts/*` (`check-categories.js`, `seed-and-test.js`, `test-connection.js`) | — | `n/a` (scripts auxiliares) |
