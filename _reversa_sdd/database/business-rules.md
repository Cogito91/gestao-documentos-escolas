# Regras de Negócio no Banco de Dados (Triggers & RLS)

1. **Validação de Código de Convite no Cadastro (`handle_new_user`, `supabase_security_lockdown.sql:97-169`):** 🟢
   - Se `profiles` já tiver usuários, exige `invite_code` igual a `school_security_settings.invite_code` (case-insensitive) e força `role = 'professor'` e `is_active = false`.
   - Se `profiles` estiver vazia (`is_first_user = true`), cria o primeiro usuário como `'pedagoga'` ativa.
2. **Atualização automática de `updated_at` (`update_updated_at_column`, `supabase_setup.sql:131-147`):** 🟢
   - Triggers `BEFORE UPDATE` em `profiles` e `documents`.
3. **Isolamento RLS por Papel e Status Ativo:** 🟢
   - Documentos: professor só lê/edita os seus (`status IN ('pendente', 'devolvido')`) e só exclui se `status = 'pendente'`; Pedagoga/Admin lê e revisa todos.
   - Storage (`school-documents`, `fix_storage_and_profiles_rls.sql:9-16`): upload permitido na pasta `${auth.uid()}` ou por `is_pedagoga_or_admin()`.
4. **Ponto de atenção (`teacher_daily_logs`):** 🟡
   - `supabase_daily_logs_schema.sql` define políticas permissivas (`USING (true)`), permitindo leitura/escrita ampla para suportar sync rápido.
