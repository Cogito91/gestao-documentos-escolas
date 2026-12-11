# Autenticação e Aprovação (`autenticacao-e-aprovacao`)

## Visão Geral
Controla o acesso à plataforma escolar (`E.M. Antônio Matias`) por meio de login com e-mail/senha, auto-cadastro de docentes protegido por código de convite da escola, bloqueio preventivo em tela de espera até aprovação da Pedagoga e suporte a modo de simulação dual-persona (`pedagoga` e `professor`). 🟢

## Responsabilidades
- Autenticar usuários existentes via Supabase Auth (`signInWithPassword`) e gerenciar ciclo de vida de sessão (`onAuthStateChange`). 🟢
- Permitir auto-cadastro exclusivo para o perfil `professor`, validando campos obrigatórios, força de senha e código de convite escolar. 🟢
- Reter usuários recém-cadastrados ou bloqueados (`is_active = false`) na tela [`PendingApprovalScreen`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/components/auth/PendingApprovalScreen.tsx) com consulta sob demanda do status de liberação. 🟢
- Permitir redefinição de senha via e-mail (`resetPasswordForEmail`). 🟢
- Disponibilizar modo simulação em `sessionStorage` (`pedagoga` / `ingles_manha`) para testes sem alterar dados reais do Supabase. 🟢

## Regras de Negócio
- Todo auto-cadastro força `role = 'professor'` e `is_active = false` tanto no cliente (`authService.ts:75,99`) quanto no trigger SQL `handle_new_user` (`supabase_security_lockdown.sql:157-160`). 🟢
- Exceção de bootstrap: se `profiles` estiver completamente vazia no banco, o primeiro usuário criado recebe `role = 'pedagoga'` e `is_active = true` (`supabase_security_lockdown.sql:114-143`). 🟢
- A senha no cadastro deve ter no mínimo **8 caracteres** e coincidir com a confirmação (`AuthModal.tsx:89-95`). 🟢
- O código de convite é normalizado com `trim().toUpperCase()` e possui fallback `'MATIAS2026'` caso RPC e tabela `school_security_settings` estejam indisponíveis (`authService.ts:67,187`). 🟢
- Se `fetchProfile` falhar ou não encontrar registro em `profiles`, o sistema aplica fallback seguro com `is_active = false` (`AuthContext.tsx:62-75`, `authService.ts:26-40`). 🟢
- Atualizações de perfil pela Pedagoga gravam override local em `localStorage` (`teacher_profile_overrides_v1`) e removem iterativamente colunas ausentes no schema Postgres para evitar falha total (`authService.ts:109-148`). 🟢

## Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de Aceite |
|----|-----------|-----------|-------------------|
| RF-01 | Login com e-mail e senha via Supabase Auth | Must | Sessão criada e perfil carregado no `AuthContext` 🟢 |
| RF-02 | Auto-cadastro de professor com Código de Convite | Must | Conta criada com `role = 'professor'` e `is_active = false` 🟢 |
| RF-03 | Tela de espera para contas não aprovadas | Must | Usuário com `is_active = false` visualiza `PendingApprovalScreen` 🟢 |
| RF-04 | Recuperação de senha por e-mail | Should | Dispara `resetPasswordForEmail` quando e-mail é informado 🟢 |
| RF-05 | Alternância para Modo Simulação (1 clique) | Could | Persiste `app_simulation_mode` em `sessionStorage` sem chamar Supabase 🟢 |

## Requisitos Não Funcionais

| Tipo | Requisito inferido | Evidência no código | Confiança |
|------|--------------------|---------------------|-----------|
| Segurança | Bloqueio de auto-atribuição de papel `pedagoga`/`admin` no cliente e no trigger SQL | `src/services/authService.ts:75`, `supabase_security_lockdown.sql:157` | 🟢 |
| Segurança | Políticas RLS exigem `is_active = true` (`is_approved_user()`) para acessar dados escolares | `supabase_security_lockdown.sql:25-32,183-190` | 🟢 |
| Disponibilidade | Retry iterativo (até 4 tentativas) removendo colunas ausentes ao atualizar `profiles` | `src/services/authService.ts:124-147` | 🟢 |

## Critérios de Aceitação

```gherkin
Dado que um visitante acessa a aba "Novo Cadastro" no AuthModal
Quando preenche nome, e-mail, disciplina, turno, senha >= 8 dígitos e o Código de Convite válido
Então a conta é criada no Supabase Auth com role "professor" e is_active = false e exibe mensagem de aguardo de aprovação.

Dado que um professor com is_active = false realiza login
Quando o AuthContext carrega seu perfil
Então o sistema bloqueia os painéis principais e exibe a PendingApprovalScreen com os botões "Verificar se já fui Liberado(a)" e "Sair da Conta".

Dado que o usuário tenta cadastrar senha com menos de 8 caracteres ou confirmação divergente
Quando submete o formulário
Então o sistema bloqueia o envio e exibe mensagem de erro de validação sem chamar o Supabase.
```

## Prioridade (MoSCoW)

| Requisito | MoSCoW | Justificativa |
|-----------|--------|---------------|
| RF-01 Login e sessão | Must | Porta de entrada obrigatória para toda a aplicação 🟢 |
| RF-02 Cadastro com convite | Must | Impede cadastros externos não autorizados 🟢 |
| RF-03 Tela de aprovação pendente | Must | Garante sigilo escolar antes da liberação pela Pedagoga 🟢 |
| RF-04 Esqueci minha senha | Should | Importante para autonomia do docente, com fallback via Coordenação 🟢 |
| RF-05 Modo simulação | Could | Ferramenta de demonstração/teste rápido, não essencial para operação real 🟢 |

## Rastreabilidade de Código

| Arquivo | Função / Classe | Cobertura |
|---------|-----------------|-----------|
| `src/contexts/AuthContext.tsx` | `AuthProvider`, `useAuth`, `fetchProfile` | 🟢 |
| `src/services/authService.ts` | `authService` (`signIn`, `signUp`, `updateTeacherProfile`, `getSchoolInviteCode`) | 🟢 |
| `src/components/auth/AuthModal.tsx` | `AuthModal`, `getPasswordStrength`, `handleSubmit`, `handleForgotPassword` | 🟢 |
| `src/components/auth/PendingApprovalScreen.tsx` | `PendingApprovalScreen`, `handleRefresh` | 🟢 |
