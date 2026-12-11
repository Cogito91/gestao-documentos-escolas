# Fluxograma Detalhado — `auth.signUp`

```mermaid
flowchart TD
    A[Submit do formulário Novo Cadastro] --> B{Campos obrigatórios preenchidos?}
    B -- Não --> E1[Erro: campos obrigatórios]
    B -- Sim --> C{password.length >= 8 e igual a confirmPassword?}
    C -- Não --> E2[Erro de senha]
    C -- Sim --> D{Disciplina e Código de Convite preenchidos?}
    D -- Não --> E3[Erro de disciplina ou convite]
    D -- Sim --> F[Normaliza inviteCode: trim + upperCase]
    F --> G[supabase.auth.signUp com role='professor' no metadata]
    G --> H{Erro no Supabase Auth?}
    H -- Sim --> E4[Exibe erro amigável de Auth]
    H -- Não --> I[Upsert em profiles com is_active=false]
    I --> J[Exibe mensagem de sucesso e volta para aba Login]
```
