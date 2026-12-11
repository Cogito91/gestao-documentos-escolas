# Autenticação e Aprovação, Casos Extremos (Edge Cases)

- **EC-01 — Usuário autenticado no Supabase Auth sem linha em `profiles`:** `fetchProfile` e `getCurrentProfile` constroem `fallbackProfile` com `is_active: false`, impedindo acesso indevido aos dashboards (`AuthContext.tsx:62-74`). 🟢
- **EC-02 — Coluna `shift` ou outra coluna opcional ausente no schema `profiles`:** `updateTeacherProfile` captura o erro PostgREST/Postgres, remove a coluna faltante do payload e re-executa até 4 vezes, mantendo os dados em `localStorage` (`authService.ts:124-147`). 🟢
- **EC-03 — Modo simulação ativo durante evento `onAuthStateChange`:** O listener verifica `sessionStorage.getItem('app_simulation_mode')` e retorna imediatamente para não sobrescrever o perfil simulado (`AuthContext.tsx:110`). 🟢
- **EC-04 — RPC `get_school_invite_code` indisponível:** Faz fallback sequencial para `school_security_settings` e, por fim, para `'MATIAS2026'` (`authService.ts:162-188`). 🟢
