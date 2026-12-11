# Domínio e Regras de Negócio — `gestao-documentos-escolas`

**Escala de confiança:** 🟢 CONFIRMADO | 🟡 INFERIDO | 🔴 LACUNA

---

## 1. Glossário de Domínio

| Termo | Definição no sistema |
|---|---|
| **Pedagoga** | Coordenadora pedagógica (`role = 'pedagoga'`). Aprova professores, define prazos/bimestres, avalia documentos e gerencia horários/regentes. 🟢 |
| **Professor(a)** | Docente (`role = 'professor'`). Envia documentos regulares/especiais, registra diário de bordo, ocorrências e planeja aulas. 🟢 |
| **Professor Regente** | Professor responsável por uma turma específica (configurado em `classroomService` e destacado com ⭐ na grade horária). 🟢 |
| **Bimestre** | Período letivo (`1º`, `2º`, `3º`, `4º Bimestre` ou `Anual / Geral`) usado para agrupar obrigações e entregas. 🟢 |
| **Documento Regular** | Entrega vinculada a uma `DocumentCategory` obrigatória do bimestre. 🟢 |
| **Atividade Emergencial** | Plano de aula enviado pelo professor para ser impresso/aplicado pela Pedagoga em dias de ausência (`special_kind = 'emergencial'`). 🟢 |
| **Atestado / Declaração** | Comprovante de ausência médica ou institucional vinculado a datas (`special_kind = 'atestado'`). 🟢 |
| **Ocorrência** | Registro disciplinar de aluno por turma e tempo de aula (`special_kind = 'ocorrencia'`). 🟢 |
| **Diário de Bordo** | Registro diário de conteúdo ministrado, tarefa de sala, tarefa de casa e próximo plano por turma/tempo. 🟢 |
| **Código de Convite** | Chave compartilhada pela Pedagoga para impedir auto-cadastros externos não autorizados (padrão `'MATIAS2026'`). 🟢 |
| **Inadimplente** | Professor que ainda possui ao menos uma categoria obrigatória do bimestre sem entrega regular. 🟢 |

---

## 2. Regras de Negócio Extraídas

1. **Bloqueio de auto-cadastro sem aprovação:** Todo professor recém-cadastrado recebe `role = 'professor'` e `is_active = false`, ficando retido na `PendingApprovalScreen` até liberação da Pedagoga (`authService.ts:75,99`, `supabase_security_lockdown.sql:121-161`). 🟢
2. **Primeiro usuário bootstrap:** No SQL de hardening (`supabase_security_lockdown.sql:114-143`), se a tabela `profiles` estiver vazia, o primeiro usuário é promovido automaticamente a `pedagoga` ativa. 🟢
3. **Separação Anos Finais vs. EJA:** Conforme histórico Git (`8f7c895`, `d8b03e7`), turmas da EJA pertencem exclusivamente ao turno da Noite e possuem paleta de cores própria distinta do Ensino Regular (6º ao 9º ano). 🟢
4. **Exigência de evidências:** Categorias marcadas com `[EXIGE_EVIDENCIA]` impedem o envio do documento sem ao menos 1 arquivo de evidência anexado (`UploadModal.tsx:163`). 🟢
5. **Parecer obrigatório na devolução:** A Pedagoga não pode devolver um documento sem preencher orientações no campo `feedback` (`ReviewModal.tsx:39`). 🟢
6. **Reenvio reinicia análise:** Ao editar/reenviar um documento devolvido ou pendente, seu status volta automaticamente para `'pendente'` (`documentService.ts:236`). 🟢
7. **Proteção de eventos oficiais SEMED:** Eventos do calendário oficial SEMED Manaus 2026 são mesclados em leitura e deduplicados por `data::título` (`pedagogicalService.ts:261-267`). 🟢
8. **Sincronização resiliente offline-first:** Diário de bordo, calendário do professor e mapa de sala salvam em `localStorage` imediatamente e sincronizam com Supabase via tabela dedicada (`teacher_daily_logs`) ou mensagens estruturadas (`<!--..._SYNC_v1-->`) (`teacherCalendarService.ts`, `classroomService.ts`). 🟢
9. **Omissão de mensagens técnicas:** Mensagens com prefixo `<!--TEACHER_CALENDAR_SYNC` são filtradas da caixa de entrada humana (`messageService.ts:51-53`). 🟢
10. **Lacuna de sincronização de `customEvents` e `activities` em tabela dedicada:** `activities`, `assessments` e `customEvents` dependem do snapshot JSON em `messages` (não há tabelas dedicadas para eles no DDL) (`teacherCalendarService.ts:173-208`). 🟡
