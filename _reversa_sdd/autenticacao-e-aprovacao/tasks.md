# Autenticação e Aprovação, Tarefas de Implementação

## Pré-requisitos
- [ ] Projeto Supabase com Auth habilitado e tabela `public.profiles` + `public.school_security_settings` criadas.
- [ ] Trigger `on_auth_user_created` (`handle_new_user`) aplicado via `supabase_security_lockdown.sql`.

## Tarefas
- [ ] T-01, Implementar `AuthProvider` e `useAuth` com suporte a sessão Supabase e modo simulação
  - Origem no legado: `src/contexts/AuthContext.tsx:41-213`
  - Critério de pronto: Sessão persiste entre reloads e fallback de perfil retorna `is_active: false`
  - Confiança: 🟢
- [ ] T-02, Implementar `authService` (`signIn`, `signUp`, `updateTeacherProfile`, `setTeacherActiveStatus`, `getSchoolInviteCode`, `updateSchoolInviteCode`)
  - Origem no legado: `src/services/authService.ts:4-250`
  - Critério de pronto: Auto-cadastro força `role='professor'` e `is_active=false`; retry de update remove colunas ausentes
  - Confiança: 🟢
- [ ] T-03, Construir `AuthModal` com abas Login/Cadastro, indicador de força de senha, recuperação de senha e botões de simulação
  - Origem no legado: `src/components/auth/AuthModal.tsx:33-510`
  - Critério de pronto: Validações de campos, senha >= 8 chars e tradução de erros funcionando
  - Confiança: 🟢
- [ ] T-04, Construir `PendingApprovalScreen` com verificação sob demanda (`refreshProfile`) e logout
  - Origem no legado: `src/components/auth/PendingApprovalScreen.tsx:16-117`
  - Critério de pronto: Usuário com `is_active=false` fica retido até aprovação da Pedagoga
  - Confiança: 🟢

## Tarefas de Teste
- [ ] TT-01, Testar cadastro com código de convite válido e confirmar `is_active=false`
- [ ] TT-02, Testar rejeição de senha < 8 caracteres e senhas divergentes
- [ ] TT-03, Testar fluxo de aprovação pela Pedagoga e liberação na `PendingApprovalScreen`
