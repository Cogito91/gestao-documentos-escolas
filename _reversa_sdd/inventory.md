# Inventário do Projeto — `gestao-documentos-escolas`

**Gerado em:** 2026-12-10T17:09:18Z
**Linguagem principal:** TypeScript (`.tsx`: 26, `.ts`: 20)
**Stack:** React 18 + Vite 6 + Tailwind CSS 3 + Supabase + Capacitor (Android) + PWA
**Total de arquivos analisados (código, SQL, configs e assets de raiz/src/public):** 105 (excluindo `node_modules/`, `.git/`, `dist/`, `.reversa/`, `_reversa_sdd/`, `.agents/`, `.claude/` e `android/`)

---

## 1. Estrutura de Pastas

```text
gestao-documentos-escolas/
├── .github/workflows/
│   └── deploy-pages.yml            # Pipeline CI/CD GitHub Pages
├── public/
│   ├── manifest.webmanifest        # Manifesto PWA
│   └── sw.js                       # Service Worker PWA
├── scripts/
│   ├── check-categories.js         # Utilitário de verificação de categorias
│   ├── seed-and-test.js            # Script de seed/teste de dados
│   └── test-connection.js          # Teste de conexão Supabase
├── src/
│   ├── components/
│   │   ├── auth/                   # AuthModal, PendingApprovalScreen
│   │   ├── birthdays/              # BirthdaysModal
│   │   ├── calendar/               # SchoolCalendarModal, TeacherCalendarModal
│   │   ├── classroom/              # ClassroomMappingModal
│   │   ├── common/                 # PwaStatusBar, VoiceDictationButton
│   │   ├── curriculum/             # CurriculumViewModal
│   │   ├── dashboard/              # PedagogaDashboard, ProfessorDashboard
│   │   ├── dev/                    # GodModeOverlay
│   │   ├── diary/                  # DiarioDeBordoModal
│   │   ├── documents/              # DocumentThumbnail, OccurrenceModal, ReviewModal, SpecialDocumentModal, UploadModal
│   │   ├── layout/                 # Navbar
│   │   ├── messages/               # MessagesModal, UnreadMessageNotification
│   │   └── pedagoga/               # SettingsModal, TeacherManagerModal
│   ├── contexts/
│   │   └── AuthContext.tsx         # Contexto global de autenticação e perfil
│   ├── data/
│   │   ├── curriculumByDiscipline.json
│   │   ├── curriculumData.ts
│   │   ├── parseCurriculum.ts
│   │   ├── rawCurriculumCsv.ts
│   │   ├── semedCalendar2026.ts
│   │   └── simulatedSchoolData.ts
│   ├── lib/
│   │   ├── browserNotifications.ts
│   │   ├── supabaseClient.ts
│   │   └── utils.ts
│   ├── services/
│   │   ├── authService.ts
│   │   ├── classroomService.ts
│   │   ├── diaryAlarmService.ts
│   │   ├── documentService.ts
│   │   ├── messageService.ts
│   │   ├── notificationService.ts
│   │   ├── pedagogicalService.ts
│   │   ├── storageService.ts
│   │   └── teacherCalendarService.ts
│   ├── types/
│   │   └── database.types.ts
│   ├── App.tsx
│   └── main.tsx
├── *.sql (8 arquivos na raiz)      # Schemas, triggers e políticas RLS Supabase
├── index.html                      # Entry point HTML
├── netlify.toml                    # Configuração de deploy Netlify
├── package.json                    # Manifesto npm e dependências
├── postcss.config.js               # Configuração PostCSS
├── tailwind.config.js              # Configuração Tailwind CSS
├── tsconfig.json                   # Configuração TypeScript
└── vite.config.ts                  # Configuração Vite
```

---

## 2. Contagem por Extensão

| Extensão | Quantidade | Observação |
|---|---:|---|
| `.tsx` | 26 | Componentes React e dashboards |
| `.ts` | 20 | Serviços, dados, utilitários e tipos |
| `.jpeg` / `.png` / `.svg` | 27 | Imagens e ativos visuais |
| `.sql` | 8 | Scripts de banco, RLS e triggers Supabase |
| `.js` | 6 | Configs, scripts utilitários e `sw.js` |
| `.json` | 5 | `package.json`, `tsconfig.json`, dados curriculares |
| Outros (`.html`, `.css`, `.yml`, `.toml`, `.webmanifest`, `.md`, `.example`, `.py`, `.pdf`, `.epub`, `.gitignore`) | 13 | Configs de build, CI/CD e documentos de apoio |
| **Total** | **105** | |

---

## 3. Pontos de Entrada (Entry Points)

- **Web / SPA:** `index.html` → `src/main.tsx` → `src/App.tsx`
- **Build & Bundler:** `vite.config.ts`
- **PWA:** `public/manifest.webmanifest` e `public/sw.js`
- **CI/CD:** `.github/workflows/deploy-pages.yml` e `netlify.toml`
- **Mobile (Android):** `@capacitor/core` / `@capacitor/android` (pasta `android/`)

---

## 4. Módulos Identificados para Escavação

| Módulo | Escopo principal |
|---|---|
| `auth` | `src/contexts/AuthContext.tsx`, `src/services/authService.ts`, `src/components/auth/*` |
| `documents` | `src/services/documentService.ts`, `src/services/storageService.ts`, `src/components/documents/*` |
| `pedagoga` | `src/components/dashboard/PedagogaDashboard.tsx`, `src/components/pedagoga/*`, `src/services/pedagogicalService.ts` |
| `professor` | `src/components/dashboard/ProfessorDashboard.tsx` |
| `calendar` | `src/components/calendar/*`, `src/services/teacherCalendarService.ts`, `src/data/semedCalendar2026.ts` |
| `diary` | `src/components/diary/*`, `src/services/diaryAlarmService.ts` |
| `curriculum` | `src/components/curriculum/*`, `src/data/curriculum*`, `src/data/parseCurriculum.ts`, `src/data/rawCurriculumCsv.ts` |
| `classroom` | `src/components/classroom/*`, `src/services/classroomService.ts` |
| `messages` | `src/components/messages/*`, `src/components/birthdays/*`, `src/services/messageService.ts`, `src/services/notificationService.ts`, `src/lib/browserNotifications.ts` |
| `platform` | `src/lib/supabaseClient.ts`, `src/types/database.types.ts`, `src/components/common/*`, `src/components/layout/*`, `src/components/dev/GodModeOverlay.tsx`, `public/sw.js`, `*.sql` |

---

## 5. Testes e Banco de Dados

- **Testes automatizados:** Nenhum arquivo `*.test.*` ou `*.spec.*` encontrado (`test_file_count: 0`, `test_framework: null`).
- **Banco de dados (Supabase / PostgreSQL):** 8 arquivos SQL na raiz (`supabase_setup.sql`, `supabase_complementary_modules.sql`, `supabase_daily_logs_schema.sql`, `supabase_security_lockdown.sql`, `fix_storage_and_profiles_rls.sql`, `fix_trigger.sql`, `add_bimestre_column.sql`, `update_teacher_profiles_schema.sql`) e tipagem em `src/types/database.types.ts`.
