# Matriz de Permissões (RBAC & RLS) — `gestao-documentos-escolas`

**Fontes:** [`supabase_setup.sql`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/supabase_setup.sql), [`supabase_security_lockdown.sql`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/supabase_security_lockdown.sql), [`fix_storage_and_profiles_rls.sql`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/fix_storage_and_profiles_rls.sql).

---

## Papéis do Sistema

- `admin`: Superusuário administrativo (`is_pedagoga_or_admin() = true`). 🟢
- `pedagoga`: Coordenação pedagógica (`is_pedagoga_or_admin() = true`). 🟢
- `professor` (ativo, `is_active = true`): Docente aprovado. 🟢
- `professor` (inativo, `is_active = false`): Recém-cadastrado ou bloqueado (retido na `PendingApprovalScreen`). 🟢

---

## Matriz de Permissões por Funcionalidade

| Recurso / Ação | Prof. Inativo | Prof. Ativo | Pedagoga | Admin |
|---|:---:|:---:|:---:|:---:|
| Ver próprio perfil | ✅ | ✅ | ✅ | ✅ |
| Ver perfis de colegas | ❌ | ✅ | ✅ | ✅ |
| Aprovar / bloquear professores | ❌ | ❌ | ✅ | ✅ |
| Editar horário/cadastro de outro professor | ❌ | ❌ | ✅ | ✅ |
| Consultar / alterar Código de Convite | ❌ | ❌ | ✅ | ✅ |
| Criar / editar / excluir categorias e prazos | ❌ | ❌ | ✅ | ✅ |
| Enviar documentos e criar pastas próprias | ❌ | ✅ | ✅ | ✅ |
| Ver documentos de outros professores | ❌ | ❌ | ✅ | ✅ |
| Aprovar / devolver documentos (`reviewDocument`) | ❌ | ❌ | ✅ | ✅ |
| Excluir documento próprio `'pendente'` | ❌ | ✅ | ❌ | ✅ |
| Gerenciar eventos do calendário escolar | ❌ | ❌ | ✅ | ✅ |
| Definir professor regente de turma | ❌ | ❌ | ✅ | ✅ |
| Ler/escrever Diário de Bordo | ❌ | ✅ | ✅ | ✅ |

> **Observação de segurança:** Em `supabase_daily_logs_schema.sql:23-32`, as políticas de `teacher_daily_logs` estão com `USING (true)` / `WITH CHECK (true)` para facilitar sincronização; recomenda-se restringir a `is_approved_user()` em produção. 🟡
