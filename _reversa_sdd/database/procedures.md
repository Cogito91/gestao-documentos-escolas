# Stored Procedures e Funções SQL — `gestao-documentos-escolas`

| Função | Parâmetros | Retorno | Segurança / Lógica |
|---|---|---|---|
| `public.handle_new_user()` | — (Trigger) | `trigger` | `SECURITY DEFINER`: valida `invite_code` e cria registro em `profiles` ao inserir em `auth.users`. 🟢 |
| `public.update_updated_at_column()` | — (Trigger) | `trigger` | Atualiza `new.updated_at = timezone('utc', now())`. 🟢 |
| `public.current_user_role()` | — | `user_role` | `STABLE SECURITY DEFINER`: consulta `role` de `auth.uid()` sem recursão RLS. 🟢 |
| `public.is_approved_user()` | — | `boolean` | `STABLE SECURITY DEFINER`: verifica `is_active = true` para `auth.uid()`. 🟢 |
| `public.is_pedagoga_or_admin()` | — | `boolean` | `STABLE SECURITY DEFINER`: verifica `role IN ('pedagoga', 'admin') AND is_active = true`. 🟢 |
| `public.get_school_invite_code()` | — | `text` | `SECURITY DEFINER`: exige `is_pedagoga_or_admin()` e retorna `invite_code` (fallback `'MATIAS2026'`). 🟢 |
| `public.update_school_invite_code(new_code)` | `new_code text` | `boolean` | `SECURITY DEFINER`: exige `is_pedagoga_or_admin()` e `length(trim(new_code)) >= 4`. 🟢 |
