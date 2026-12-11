# Mensagens, Notificações e Aniversários, Casos Extremos

- **EC-01 — Falha de RLS ao marcar mensagem como lida no Supabase:** `markAsRead` já gravou os IDs em `read_message_ids_${userId}`, evitando que o alerta reapareça na sessão (`messageService.ts:79-91`). 🟢
- **EC-02 — Mensagens de sync do mapa de sala (`<!--CLASSROOM_MAPPING_SYNC_v1-->`):** Atenção: `messageService.ts:52` filtra explicitamente `<!--TEACHER_CALENDAR_SYNC`, devendo-se garantir filtro equivalente para tags de sala se compartilharem usuários distintos. 🟡
