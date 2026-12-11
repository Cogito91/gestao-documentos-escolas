# Relacionamentos do Banco de Dados — `gestao-documentos-escolas`

| Origem | Destino | Cardinalidade | Comportamento `ON DELETE` |
|---|---|---|---|
| `profiles.id` | `auth.users(id)` | 1:1 | `CASCADE` 🟢 |
| `custom_folders.teacher_id` | `profiles(id)` | N:1 | `CASCADE` 🟢 |
| `documents.teacher_id` | `profiles(id)` | N:1 | `CASCADE` 🟢 |
| `documents.reviewed_by` | `profiles(id)` | N:1 | `SET NULL` 🟢 |
| `documents.category_id` | `document_categories(id)` | N:1 | `SET NULL` 🟢 |
| `documents.folder_id` | `custom_folders(id)` | N:1 | `SET NULL` 🟢 |
| `messages.sender_id` | `profiles(id)` | N:1 | `CASCADE` 🟢 |
| `messages.recipient_id` | `profiles(id)` | N:1 | `CASCADE` 🟢 |
| `messages.document_id` | `documents(id)` | N:1 | `SET NULL` 🟢 |
| `notifications.user_id` | `profiles(id)` | N:1 | `CASCADE` 🟢 |
| `teacher_schedules.teacher_id` | `profiles(id)` | N:1 | `CASCADE` 🟢 |
| `school_events.created_by` | `profiles(id)` | N:1 | `SET NULL` 🟢 |
| `teacher_daily_logs.teacher_id` | `profiles(id)` | N:1 | `CASCADE` 🟢 |
