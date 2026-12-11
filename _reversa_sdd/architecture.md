# Arquitetura do Sistema — `gestao-documentos-escolas`

**Escala:** 🟢 CONFIRMADO | 🟡 INFERIDO | 🔴 LACUNA

## 1. Visão Geral

Aplicação web **SPA / PWA** em React 18 + TypeScript + Vite 6 + Tailwind CSS 3, empacotável para Android via Capacitor 8, utilizando **Supabase** como backend (Auth, PostgreSQL com RLS, Storage e RPCs) e **`localStorage`/`sessionStorage`** como camada de resiliência offline-first. 🟢

## 2. Integrações Externas e APIs

- **Supabase Auth:** Login, cadastro com metadata, recuperação de senha. 🟢
- **Supabase PostgREST / RPC:** CRUD em `profiles`, `documents`, `document_categories`, `custom_folders`, `messages`, `notifications`, `teacher_schedules`, `school_events`, `birthdays`, `teacher_daily_logs`, `school_security_settings` e RPCs `get_school_invite_code` / `update_school_invite_code`. 🟢
- **Supabase Storage:** Bucket `school-documents` para arquivos pedagógicos e horários, com URLs assinadas de 1 ano. 🟢
- **Browser APIs:** Service Worker (`public/sw.js`), Web Notifications, Web Audio API (alarmes e gamificação), `MediaRecorder` + `modern-screenshot`/`html2canvas` (GodMode). 🟢

## 3. Dívidas Técnicas Identificadas

1. **Ausência de testes automatizados:** `0` arquivos `*.test.*` ou `*.spec.*` em todo o projeto. 🟢
2. **Canal de sincronização via `messages`:** `teacherCalendarService` e `classroomService` gravam payloads JSON inteiros na tabela `messages` com tags HTML comentadas, o que mistura tráfego de chat humano com estado de aplicação. 🟢
3. **Componentes monolíticos:** `DiarioDeBordoModal.tsx` (3.512 linhas), `ProfessorDashboard.tsx` (2.131 linhas), `CurriculumViewModal.tsx` (2.017 linhas), `TeacherCalendarModal.tsx` (1.888 linhas) e `ClassroomMappingModal.tsx` (1.653 linhas) concentram UI, regras e estado. 🟢
4. **Credenciais fallback no código cliente:** `supabaseClient.ts:3-4` contém URL e anon key públicas em fallback (padrão Supabase client-side, mas exige RLS rigorosa no servidor). 🟢
5. **Política RLS permissiva em `teacher_daily_logs`:** `USING (true)` em `supabase_daily_logs_schema.sql`. 🟢
