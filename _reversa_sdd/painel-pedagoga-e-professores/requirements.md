# Painel da Pedagoga e Gestão de Professores (`painel-pedagoga-e-professores`)

## Visão Geral
Centraliza a coordenação pedagógica (`PedagogaDashboard`), o gerenciamento de docentes, horários e turmas regentes (`TeacherManagerModal`) e as configurações de prazos por bimestre e código de convite escolar (`SettingsModal`). 🟢

## Responsabilidades
- Exibir métricas interativas do bimestre (entregas do mês, pendentes, devolvidos, inadimplentes) e matriz Professor × Categoria. 🟢
- Permitir aprovar/bloquear contas de professores (`is_active`) e enviar cobranças diretas de pendências. 🟢
- Gerenciar categorias de documentos por bimestre, prazos, exigência de evidências e código de convite da escola. 🟢
- Gerenciar cadastro, turnos (Manhã, Tarde, Noite), horários de aula (5 tempos por turno) e atribuição de regência (⭐). 🟢

## Regras de Negócio
- Inferência de bimestre por data quando ausente na categoria/tag: meses 1–4 (`1º`), 5–7 (`2º`), 8–9 (`3º`), 10–12 (`4º`) (`PedagogaDashboard.tsx:110-115`). 🟢
- Inadimplentes: professores sem entrega regular para uma ou mais `bimestreCategories` (`PedagogaDashboard.tsx:142-153`). 🟢
- Turmas EJA pertencem ao turno da Noite e possuem cores exclusivas distintas do Ensino Regular (`TeacherManagerModal.tsx:276-300`, commit `8f7c895`). 🟢
- Criar categoria em `SettingsModal` cria automaticamente evento `'pedagogico'` no calendário escolar (`SettingsModal.tsx:97-106`). 🟢

## Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de Aceite |
|---|---|---|---|
| RF-01 | Matriz de entregas filtrada por bimestre e cards clicáveis | Must | Abas e filtros atualizam listagem e persistem em `sessionStorage` 🟢 |
| RF-02 | Aprovação/bloqueio de professores pendentes | Must | Atualiza `profiles.is_active` via `authService.setTeacherActiveStatus` 🟢 |
| RF-03 | Gestão de categorias, prazos e código de convite | Must | CRUD completo em `document_categories` e `school_security_settings` 🟢 |
| RF-04 | Grade horária semanal por turno e marcação de regência | Should | Horários salvos por `day_of_week` + `period` e ⭐ exibida na turma regente 🟢 |

## Critérios de Aceitação

```gherkin
Dado que a Pedagoga seleciona "1º Bimestre" no PedagogaDashboard
Quando um professor não enviou uma categoria obrigatória do 1º Bimestre
Então ele aparece na aba "Inadimplentes" com a lista exata de categorias faltantes.

Dado que a Pedagoga clica em "Aprovar" para um professor pendente
Quando confirma a ação
Então o campo is_active do professor passa para true e ele sai da fila de aprovação.
```

## Rastreabilidade de Código
- `src/components/dashboard/PedagogaDashboard.tsx`, `src/components/pedagoga/SettingsModal.tsx`, `src/components/pedagoga/TeacherManagerModal.tsx`, `src/services/pedagogicalService.ts` 🟢
