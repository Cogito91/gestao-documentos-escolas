# Dicionário de Dados — `gestao-documentos-escolas`

**Fonte:** [`src/types/database.types.ts`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/types/database.types.ts) e serviços do sistema.

---

## Enums e Tipos Base

| Tipo | Valores possíveis | Origem |
|---|---|---|
| `UserRole` | `'admin' \| 'pedagoga' \| 'professor'` | `database.types.ts:1` 🟢 |
| `DocumentStatus` | `'pendente' \| 'em_analise' \| 'aprovado' \| 'devolvido'` | `database.types.ts:2` 🟢 |
| `NotificationType` | `'document_status' \| 'new_message' \| 'deadline_warning' \| 'system'` | `database.types.ts:3` 🟢 |
| `SpecialDocumentKind` | `'regular' \| 'emergencial' \| 'atestado' \| 'ocorrencia'` | `database.types.ts:43` 🟢 |
| `SimulationMode` | `'pedagoga' \| 'ingles_manha' \| null` | `AuthContext.tsx:11` 🟢 |

---

## Entidade: `Profile` (`profiles`)

| Campo | Tipo | Obrigatório | Padrão / Observação |
|---|---|---|---|
| `id` | `string` (UUID) | Sim | ID do `auth.users` 🟢 |
| `full_name` | `string` | Sim | Nome completo 🟢 |
| `email` | `string` | Sim | E-mail de login 🟢 |
| `role` | `UserRole` | Sim | `'professor'` no auto-cadastro 🟢 |
| `discipline` | `string \| null` | Não | Disciplina principal (lista fixa em `AuthModal.tsx:20-31`) 🟢 |
| `shift` | `string \| null` | Não | `'Manhã'`, `'Tarde'`, `'Noite'` 🟢 |
| `birth_day` | `number \| null` | Não | Dia do aniversário 🟢 |
| `birth_month` | `number \| null` | Não | Mês do aniversário 🟢 |
| `schedule_file_url` | `string \| null` | Não | URL do arquivo de horário 🟢 |
| `phone` | `string \| null` | Não | Telefone/WhatsApp 🟢 |
| `avatar_url` | `string \| null` | Não | URL do avatar 🟢 |
| `is_active` | `boolean` | Sim | `false` por padrão até aprovação da Pedagoga 🟢 |
| `created_at` | `string` (ISO) | Sim | Timestamp de criação 🟢 |
| `updated_at` | `string` (ISO) | Sim | Timestamp de atualização 🟢 |

---

## Entidade: `DocumentCategory` (`document_categories`)

| Campo | Tipo | Obrigatório | Padrão / Observação |
|---|---|---|---|
| `id` | `string` (UUID) | Sim | Chave primária 🟢 |
| `name` | `string` | Sim | Nome da categoria (ex.: Plano de Aula) 🟢 |
| `description` | `string \| null` | Não | Descrição da entrega 🟢 |
| `deadline_day` | `number \| null` | Não | Dia limite 🟢 |
| `deadline_month` | `number \| null` | Não | Mês limite 🟢 |
| `deadline_date` | `string \| null` | Não | Data ISO de prazo 🟢 |
| `bimestre` | `string \| null` | Não | Bimestre associado 🟢 |
| `requires_evidence` | `boolean` | Não | Exige anexo de evidências fotográficas/comprovantes 🟢 |
| `is_active` | `boolean` | Sim | Categoria ativa 🟢 |
| `created_at` | `string` (ISO) | Sim | Timestamp de criação 🟢 |

---

## Entidade: `CustomFolder` (`custom_folders`)

| Campo | Tipo | Obrigatório | Padrão / Observação |
|---|---|---|---|
| `id` | `string` (UUID) | Sim | Chave primária 🟢 |
| `teacher_id` | `string` (UUID) | Sim | FK para `profiles.id` 🟢 |
| `name` | `string` | Sim | Nome da pasta 🟢 |
| `color` | `string` | Sim | Padrão `'#3B82F6'` (`documentService.ts:31`) 🟢 |
| `created_at` | `string` (ISO) | Sim | Timestamp de criação 🟢 |

---

## Entidade: `SchoolDocument` (`documents`)

| Campo | Tipo | Obrigatório | Padrão / Observação |
|---|---|---|---|
| `id` | `string` (UUID) | Sim | Chave primária 🟢 |
| `teacher_id` | `string` (UUID) | Sim | FK para `profiles.id` 🟢 |
| `category_id` | `string \| null` | Não | FK para `document_categories.id` (`null` em especiais/ocorrências) 🟢 |
| `folder_id` | `string \| null` | Não | FK para `custom_folders.id` 🟢 |
| `title` | `string` | Sim | Título do documento 🟢 |
| `description` | `string \| null` | Não | Texto + metadados codificados (`[bimestre]`, evidências, especiais) 🟢 |
| `file_url` | `string` | Sim | URL assinada/pública ou `'ocorrencia://registro-interno'` 🟢 |
| `file_name` | `string` | Sim | Nome original do arquivo 🟢 |
| `file_size` | `number` | Sim | Tamanho em bytes 🟢 |
| `file_type` | `string \| null` | Não | MIME type 🟢 |
| `status` | `DocumentStatus` | Sim | Inicia em `'pendente'` 🟢 |
| `feedback` | `string \| null` | Não | Parecer da coordenação 🟢 |
| `reviewed_by` | `string \| null` | Não | FK para `profiles.id` 🟢 |
| `reviewed_at` | `string \| null` | Não | Data/hora da avaliação 🟢 |
| `submitted_at` | `string` (ISO) | Sim | Data/hora do envio 🟢 |
| `updated_at` | `string` (ISO) | Sim | Última atualização 🟢 |

---

## Entidade: `TeacherSchedule` (`teacher_schedules`)

| Campo | Tipo | Obrigatório | Padrão / Observação |
|---|---|---|---|
| `id` | `string` (UUID) | Sim | Chave primária 🟢 |
| `teacher_id` | `string` (UUID) | Sim | FK para `profiles.id` 🟢 |
| `day_of_week` | `number` | Sim | `1` (Seg) a `5` (Sex) 🟢 |
| `period` | `number` | Sim | `1..5` (Manhã), `11..15` (Tarde), `21..25` (Noite) 🟢 |
| `start_time` | `string` | Sim | Horário de início (ex.: `'07:30'`) 🟢 |
| `end_time` | `string` | Sim | Horário de término (ex.: `'08:15'`) 🟢 |
| `class_name` | `string` | Sim | Turma (ex.: `'6º Ano A'`, `'EJA ...'`) 🟢 |
| `subject` | `string \| null` | Não | Disciplina ministrada no tempo 🟢 |
| `created_at` | `string` (ISO) | Não | Timestamp de criação 🟢 |

---

## Entidade: `SchoolEvent` (`school_events`)

| Campo | Tipo | Obrigatório | Padrão / Observação |
|---|---|---|---|
| `id` | `string` | Sim | UUID ou prefixo `local-ev-` / SEMED 🟢 |
| `title` | `string` | Sim | Título do evento (pode incluir emoji sticker) 🟢 |
| `description` | `string \| null` | Não | Texto ou HTML sanitizado 🟢 |
| `event_date` | `string` | Sim | Formato `YYYY-MM-DD` 🟢 |
| `event_type` | `'pedagogico' \| 'reuniao' \| 'conselho' \| 'feriado' \| 'prova' \| 'evento'` | Sim | Categoria visual do evento 🟢 |
| `created_by` | `string \| null` | Não | FK opcional para `profiles.id` 🟢 |
| `created_at` | `string` (ISO) | Não | Timestamp de criação 🟢 |

---

## Entidade: `DailyLogEntry` (`teacher_daily_logs` / `localStorage`)

| Campo | Tipo | Obrigatório | Padrão / Observação |
|---|---|---|---|
| `id` | `string` | Sim | ID local ou UUID 🟢 |
| `date` | `string` | Sim | Data `YYYY-MM-DD` 🟢 |
| `turma` | `string` | Não | Turma da aula 🟢 |
| `period` | `number` | Não | `1..5`, `11..15`, `21..25` 🟢 |
| `timeSlot` | `string` | Não | Ex.: `'07:30 - 08:15'` 🟢 |
| `subject` | `string` | Não | Disciplina 🟢 |
| `activitiesToday` | `string` | Não | Conteúdo ministrado 🟢 |
| `classwork` | `string` | Não | Tarefa de sala 🟢 |
| `homework` | `string` | Não | Tarefa de casa 🟢 |
| `nextLessonPlan` | `string` | Não | Planejamento da próxima aula 🟢 |
| `updatedAt` | `string` (ISO) | Não | Usado para resolução de conflito no sync 🟢 |

---

## Entidade: `Message` (`messages`)

| Campo | Tipo | Obrigatório | Padrão / Observação |
|---|---|---|---|
| `id` | `string` (UUID) | Sim | Chave primária 🟢 |
| `sender_id` | `string` (UUID) | Sim | FK para `profiles.id` 🟢 |
| `recipient_id` | `string` (UUID) | Sim | FK para `profiles.id` 🟢 |
| `document_id` | `string \| null` | Não | FK opcional para `documents.id` 🟢 |
| `content` | `string` | Sim | Texto ou payload de sync (`<!--..._SYNC_v1-->`) 🟢 |
| `read` | `boolean` | Sim | `false` ao enviar 🟢 |
| `created_at` | `string` (ISO) | Sim | Timestamp de criação 🟢 |

---

## Entidade: `AppNotification` (`notifications`)

| Campo | Tipo | Obrigatório | Padrão / Observação |
|---|---|---|---|
| `id` | `string` (UUID) | Sim | Chave primária 🟢 |
| `user_id` | `string` (UUID) | Sim | FK para `profiles.id` 🟢 |
| `title` | `string` | Sim | Título da notificação 🟢 |
| `message` | `string` | Sim | Corpo da notificação 🟢 |
| `type` | `NotificationType` | Sim | `'document_status' \| 'new_message' \| 'deadline_warning' \| 'system'` 🟢 |
| `read` | `boolean` | Sim | `false` por padrão 🟢 |
| `link_url` | `string \| null` | Não | Link opcional 🟢 |
| `created_at` | `string` (ISO) | Sim | Timestamp de criação 🟢 |

---

## Entidade: `Birthday` (`birthdays`)

| Campo | Tipo | Obrigatório | Padrão / Observação |
|---|---|---|---|
| `id` | `string` (UUID) | Sim | Chave primária 🟢 |
| `name` | `string` | Sim | Nome do aniversariante 🟢 |
| `birth_day` | `number` | Sim | Dia (1–31) 🟢 |
| `birth_month` | `number` | Sim | Mês (1–12) 🟢 |
| `role_or_class` | `string \| null` | Não | Cargo ou turma 🟢 |

---

## Entidade: `ClassroomLayout` (`localStorage` / `messages` sync)

| Campo | Tipo | Obrigatório | Padrão / Observação |
|---|---|---|---|
| `rows` | `number` | Sim | Padrão `5` 🟢 |
| `cols` | `number` | Sim | Padrão `6` 🟢 |
| `seats` | `Record<string, string>` | Sim | Mapa `"r-c"` → nome do aluno 🟢 |
| `observations` | `Record<string, StudentObservation[]>` | Não | Observações por aluno 🟢 |
| `boardPosition` | `'top' \| 'bottom' \| 'left' \| 'right'` | Não | Posição da lousa 🟢 |
| `teacherDeskPosition` | `TeacherDeskPosition` | Não | Posição da mesa do professor 🟢 |
| `doorPosition` | `DoorPosition` | Não | Posição da porta 🟢 |
| `deskFacing` | `'up' \| 'down' \| 'left' \| 'right'` | Não | Direção das carteiras 🟢 |
