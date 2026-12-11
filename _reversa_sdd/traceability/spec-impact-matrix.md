# Spec Impact Matrix — `gestao-documentos-escolas`

| Módulo / Feature | Depende de | Impacta diretamente | Risco de regressão |
|---|---|---|---|
| `auth` | `platform` (`supabaseClient`) | `pedagoga`, `professor`, `documents`, `messages` | Alto (controle de acesso e `is_active`) 🟢 |
| `documents` | `platform` (`utils`, `supabase`), `messages` (`notificationService`) | `pedagoga` (matriz/revisão), `professor` (progresso/pastas), `classroom` (ocorrências) | Alto 🟢 |
| `pedagoga` | `auth`, `documents`, `classroom`, `messages`, `curriculum`, `platform` | `professor` (categorias, prazos, horários, aprovação) | Alto 🟢 |
| `professor` | `documents`, `calendar`, `diary`, `curriculum`, `classroom`, `messages` | `pedagoga` (entregas e ocorrências) | Alto 🟢 |
| `calendar` | `pedagoga`, `platform` | `professor`, `diary` (compartilham `teacher_scheduled_*` e `teacher_daily_logs`) | Médio-Alto 🟢 |
| `diary` | `calendar`, `curriculum`, `messages`, `platform` | `professor` (alarmes e lançamentos) | Médio 🟢 |
| `curriculum` | `pedagoga`, `messages` | `diary`, `calendar` (agendamentos da matriz) | Médio 🟢 |
| `classroom` | `documents`, `platform` | `pedagoga` e `professor` (regência⭐ e ocorrências) | Médio 🟢 |
| `messages` | `platform` | `documents`, `pedagoga`, `professor`, `calendar` (sync tag) | Médio-Alto 🟢 |
| `platform` | — | Todos os módulos | Crítico 🟢 |
