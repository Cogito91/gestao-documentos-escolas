# ADR-003: Código de Convite Escolar e Aprovação Manual de Professores

**Status:** Aceito (implementado) 🟢
**Evidências:** `AuthModal.tsx`, `PendingApprovalScreen.tsx`, `supabase_security_lockdown.sql`

## Contexto
Como a aplicação é publicada na web pública (GitHub Pages / Netlify), qualquer pessoa com a URL poderia tentar criar uma conta.

## Decisão
1. Exigir `invite_code` válido no cadastro (validado no cliente e no trigger SQL `handle_new_user`).
2. Forçar todo auto-cadastro para `role = 'professor'` e `is_active = false`.
3. Reter contas inativas na `PendingApprovalScreen` até aprovação manual pela Pedagoga.

## Alternativas consideradas
1. **Cadastro aberto por domínio de e-mail:** Rejeitada porque professores utilizam e-mails pessoais variados.

## Consequências
- **Positivas:** Protege documentos escolares e dados de alunos contra acesso externo não autorizado.
- **Negativas:** Exige ação manual da Pedagoga para liberar cada novo professor.
