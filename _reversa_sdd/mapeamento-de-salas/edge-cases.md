# Mapeamento de Salas, Casos Extremos

- **EC-01 — Payload remoto sem regente para `9º Ano A`:** `fetchConfig` injeta automaticamente o regente padrão se ausente (`classroomService.ts:94-99`). 🟢
- **EC-02 — Usuário sem sessão Supabase ao salvar:** `saveConfig` salva em `localStorage` e retorna sem erro quando `!senderId` (`classroomService.ts:111-115`). 🟢
