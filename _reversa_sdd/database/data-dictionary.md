# Dicionário de Tabelas (DDL) — `gestao-documentos-escolas`

**Escala:** 🟢 DDL direto

## 1. Domínio: Identidade e Segurança

### `public.profiles`
| Coluna | Tipo | Nullable | Default / Constraint |
|---|---|---|---|
| `id` | `UUID` | Não | `PK`, FK `auth.users(id) ON DELETE CASCADE` 🟢 |
| `full_name` | `TEXT` | Não | — 🟢 |
| `email` | `TEXT` | Não | — 🟢 |
| `role` | `user_role` | Não | `'professor'` (`'admin' \| 'pedagoga' \| 'professor'`) 🟢 |
| `discipline` | `TEXT` | Sim | — 🟢 |
| `shift` | `TEXT` | Sim | Adicionada em `update_teacher_profiles_schema.sql` 🟢 |
| `birth_day` | `INTEGER` | Sim | Adicionada em `update_teacher_profiles_schema.sql` 🟢 |
| `birth_month` | `INTEGER` | Sim | Adicionada em `update_teacher_profiles_schema.sql` 🟢 |
| `schedule_file_url` | `TEXT` | Sim | Adicionada em `update_teacher_profiles_schema.sql` 🟢 |
| `phone` | `TEXT` | Sim | — 🟢 |
| `avatar_url` | `TEXT` | Sim | — 🟢 |
| `is_active` | `BOOLEAN` | Não | `true` (DDL base) / `false` (hardening auto-cadastro) 🟢 |
| `created_at` | `TIMESTAMPTZ` | Não | `timezone('utc', now())` 🟢 |
| `updated_at` | `TIMESTAMPTZ` | Não | `timezone('utc', now())` 🟢 |

### `public.school_security_settings`
| Coluna | Tipo | Nullable | Default / Constraint |
|---|---|---|---|
| `id` | `TEXT` | Não | `PK`, `'default'` 🟢 |
| `school_name` | `TEXT` | Não | `'E.M. Antônio Matias'` 🟢 |
| `invite_code` | `TEXT` | Não | `'MATIAS2026'` 🟢 |

## 2. Domínio: Gestão Documental

### `public.document_categories`
| Coluna | Tipo | Nullable | Default / Constraint |
|---|---|---|---|
| `id` | `UUID` | Não | `PK`, `gen_random_uuid()` 🟢 |
| `name` | `TEXT` | Não | — 🟢 |
| `description` | `TEXT` | Sim | Pode conter `[EXIGE_EVIDENCIA]` e `[BIMESTRE:...]` 🟢 |
| `deadline_day` | `INTEGER` | Sim | — 🟢 |
| `bimestre` | `TEXT` | Sim | `'1º Bimestre'` (`add_bimestre_column.sql`) 🟢 |
| `is_active` | `BOOLEAN` | Não | `true` 🟢 |
| `created_at` | `TIMESTAMPTZ` | Não | `timezone('utc', now())` 🟢 |

### `public.custom_folders`
| Coluna | Tipo | Nullable | Default / Constraint |
|---|---|---|---|
| `id` | `UUID` | Não | `PK`, `gen_random_uuid()` 🟢 |
| `teacher_id` | `UUID` | Não | FK `profiles(id) ON DELETE CASCADE` 🟢 |
| `name` | `TEXT` | Não | — 🟢 |
| `color` | `TEXT` | Não | `'#3B82F6'` 🟢 |

### `public.documents`
| Coluna | Tipo | Nullable | Default / Constraint |
|---|---|---|---|
| `id` | `UUID` | Não | `PK`, `gen_random_uuid()` 🟢 |
| `teacher_id` | `UUID` | Não | FK `profiles(id) ON DELETE CASCADE` 🟢 |
| `category_id` | `UUID` | Sim | FK `document_categories(id) ON DELETE SET NULL` 🟢 |
| `folder_id` | `UUID` | Sim | FK `custom_folders(id) ON DELETE SET NULL` 🟢 |
| `title` | `TEXT` | Não | — 🟢 |
| `description` | `TEXT` | Sim | Texto + tags JSON (`[EVIDENCIAS:]`, `[TIPO_ESPECIAL:]`) 🟢 |
| `file_url` | `TEXT` | Não | URL assinada ou URI interna 🟢 |
| `file_name` | `TEXT` | Não | — 🟢 |
| `file_size` | `BIGINT` | Não | — 🟢 |
| `file_type` | `TEXT` | Sim | — 🟢 |
| `status` | `document_status` | Não | `'pendente'` 🟢 |
| `feedback` | `TEXT` | Sim | — 🟢 |
| `reviewed_by` | `UUID` | Sim | FK `profiles(id) ON DELETE SET NULL` 🟢 |
| `reviewed_at` | `TIMESTAMPTZ` | Sim | — 🟢 |
| `submitted_at` | `TIMESTAMPTZ` | Não | `timezone('utc', now())` 🟢 |
| `updated_at` | `TIMESTAMPTZ` | Não | `timezone('utc', now())` 🟢 |

## 3. Domínio: Comunicação e Rotina Escolar

- **`public.messages`**: `id (PK)`, `sender_id (FK profiles)`, `recipient_id (FK profiles)`, `document_id (FK documents)`, `content`, `read (false)`, `created_at`. 🟢
- **`public.notifications`**: `id (PK)`, `user_id (FK profiles)`, `title`, `message`, `type (notification_type)`, `read (false)`, `link_url`, `created_at`. 🟢
- **`public.teacher_schedules`**: `id (PK)`, `teacher_id (FK profiles)`, `day_of_week (1..5)`, `period`, `start_time`, `end_time`, `class_name`, `subject`, `created_at`. 🟢
- **`public.school_events`**: `id (PK)`, `title`, `description`, `event_date (DATE)`, `event_type ('pedagogico')`, `created_by (FK profiles)`, `created_at`. 🟢
- **`public.birthdays`**: `id (PK)`, `name`, `birth_day`, `birth_month`, `role_or_class`, `created_at`. 🟢
- **`public.teacher_daily_logs`**: `id (PK)`, `teacher_id (FK profiles)`, `date (DATE)`, `turma`, `activities_today`, `classwork`, `homework`, `created_at`, `updated_at`. 🟢
