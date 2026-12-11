# Máquinas de Estado — `gestao-documentos-escolas`

---

## 1. Ciclo de Vida do Documento (`SchoolDocument.status`)

**Valores possíveis (`database.types.ts:2`, `supabase_setup.sql:18`):**
`pendente` | `em_analise` | `aprovado` | `devolvido`

> Nota: `em_analise` existe no tipo enum do banco e TypeScript, mas os fluxos atuais da UI transitam diretamente entre `pendente`, `aprovado` e `devolvido` (`ReviewModal.tsx`). 🟢

```mermaid
stateDiagram-v2
    [*] --> pendente : Professor envia (createDocument)
    pendente --> aprovado : Pedagoga aprova (ReviewModal)
    pendente --> devolvido : Pedagoga devolve com parecer obrigatório
    devolvido --> pendente : Professor edita/reenvia (updateDocument)
    pendente --> [*] : Professor exclui (deleteDocument)
    aprovado --> [*] : Estado final (protegido contra edição/exclusão)
```

---

## 2. Ciclo de Vida da Conta do Usuário (`Profile.is_active`)

```mermaid
stateDiagram-v2
    [*] --> Pendente : Auto-cadastro com Código de Convite (is_active = false)
    Pendente --> Ativo : Pedagoga aprova acesso (setTeacherActiveStatus true)
    Ativo --> Bloqueado : Pedagoga bloqueia acesso (setTeacherActiveStatus false)
    Bloqueado --> Ativo : Pedagoga reativa acesso
```
