# Autenticação e Aprovação, Design Técnico

## Interface

| Símbolo | Assinatura | Retorno | Observação |
|---|---|---|---|
| `AuthProvider` | `({ children })` | `JSX.Element` | Provedor de sessão e perfil (`AuthContext.tsx:41`) 🟢 |
| `useAuth` | `()` | `AuthContextType` | Lança erro se usado fora de `AuthProvider` (`AuthContext.tsx:207`) 🟢 |
| `authService.signIn` | `(email: string, password: string)` | `Promise<any>` | Autentica via `supabase.auth.signInWithPassword` 🟢 |
| `authService.signUp` | `(email, password, fullName, role?, discipline?, phone?, shift?, birthDay?, birthMonth?, inviteCode?)` | `Promise<any>` | Cria conta Auth + `upsert` em `profiles` com `is_active: false` 🟢 |
| `authService.updateTeacherProfile` | `(teacherId: string, updates: Partial<Profile>)` | `Promise<void>` | Salva override local + retry removendo colunas ausentes 🟢 |
| `authService.setTeacherActiveStatus` | `(teacherId: string, isActive: boolean)` | `Promise<void>` | Atualiza `profiles.is_active` 🟢 |
| `authService.getSchoolInviteCode` | `()` | `Promise<string>` | RPC → tabela `school_security_settings` → `'MATIAS2026'` 🟢 |
| `authService.updateSchoolInviteCode` | `(newCode: string)` | `Promise<void>` | Exige `length >= 4`, RPC → `upsert` em tabela 🟢 |

## Fluxo Principal
1. `AuthProvider` lê `sessionStorage.getItem('app_simulation_mode')`; se ativo, aplica `SIMULATED_PEDAGOGA_PROFILE` ou `SIMULATED_ENGLISH_MORNING_PROFILE` (`AuthContext.tsx:46-94`). 🟢
2. Sem simulação, chama `supabase.auth.getSession()` e assina `supabase.auth.onAuthStateChange()`. 🟢
3. Havendo `user`, chama `fetchProfile(user.id)` em `profiles` via `.maybeSingle()`. 🟢
4. Se `!user`, `App.tsx` renderiza `AuthModal`; se `profile.is_active === false`, renderiza `PendingApprovalScreen`; se ativo, roteia para `PedagogaDashboard` ou `ProfessorDashboard`. 🟢

## Fluxos Alternativos
- **Perfil ausente em `profiles`:** Constrói `fallbackProfile` com `is_active: false` (`AuthContext.tsx:63-74`). 🟢
- **Esqueci minha senha:** `handleForgotPassword` valida e-mail preenchido e chama `supabase.auth.resetPasswordForEmail` (`AuthModal.tsx:147-166`). 🟢
- **Erros de login/cadastro:** Traduz mensagens do Supabase (`rate limit`, `Invalid login credentials`, `User already registered`, `Código de convite`) para PT-BR (`AuthModal.tsx:130-142`). 🟢

## Dependências
- `supabaseClient` (`src/lib/supabaseClient.ts`): cliente Auth e PostgREST. 🟢
- `simulatedSchoolData` (`src/data/simulatedSchoolData.ts`): perfis simulados. 🟢

## Decisões de Design Identificadas

| Decisão | Evidência no código | Confiança |
|---|---|---|
| Hardening duplo (cliente + trigger SQL) para `role='professor'` e `is_active=false` | `authService.ts:75,99`, `supabase_security_lockdown.sql:157` | 🟢 |
| Overrides locais em `localStorage` (`teacher_profile_overrides_v1`) para resiliência de schema | `authService.ts:110-147` | 🟢 |

## Estado Interno
- `AuthContext`: `user`, `session`, `profile`, `loading`, `simulationMode`. 🟢
- `AuthModal`: `isRegister`, `loading`, `error`, `successMessage`, campos do formulário e `showPassword`. 🟢

## Observabilidade
- `console.error` / `console.warn` em falhas de `fetchProfile`, `upsert` e RPCs de código de convite. 🟢

## Riscos e Lacunas
- 🟡 Se o trigger SQL `supabase_security_lockdown.sql` não estiver aplicado no projeto Supabase, a validação do código de convite depende apenas de regras do banco padrão.
- 🟡 Botões de simulação ficam expostos na UI de login (`AuthModal.tsx:448-488`).
