# Currículo e Disciplinas (`curriculo-e-disciplinas`)

## Visão Geral
Fornece parsing e visualização interativa da Matriz Curricular SEMED por disciplina, ano, bimestre e tipo de coleta (BNCC/CO, Sequência Didática), permitindo ao professor selecionar objetos de conhecimento e agendar atividades/avaliações. 🟢

## Responsabilidades
- Fazer parsing de CSV da SEMED mantendo aspas e quebras multilinha (`parseCurriculumCsv`). 🟢
- Normalizar anos (`1º` a `9º Ano`), bimestres (`1º` a `4º Bimestre`) e nomes de componentes curriculares (`parseCurriculum.ts:109-147`). 🟢
- Exibir matriz filtrável com identidade visual por disciplina (`CurriculumViewModal`). 🟢
- Permitir seleção múltipla de objetos de conhecimento para agendamento no calendário docente. 🟢

## Regras de Negócio
- Linhas sem `ALFA-NUMÉRICO` ou sem `COMPONENTE CURRICULAR` são ignoradas (`parseCurriculum.ts:104`). 🟢
- Sub-itens de objetos de conhecimento são divididos por bullets (`●`, `•`) ou quebras de linha (`splitObjetoItems`). 🟢

## Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de Aceite |
|---|---|---|---|
| RF-01 | Parsing e normalização da matriz curricular SEMED | Must | CSV convertido em `RawCurriculumRow[]` sem perder células multilinha 🟢 |
| RF-02 | Visualização filtrada por disciplina, ano e bimestre | Must | Matriz exibe habilidades e objetos de conhecimento correspondentes 🟢 |
| RF-03 | Agendamento de atividades/avaliações a partir de objetos selecionados | Should | Salva em `teacher_scheduled_activities`/`assessments` no `localStorage` 🟢 |

## Critérios de Aceitação

```gherkin
Dado um arquivo CSV da SEMED contendo células entre aspas com quebras de linha
Quando parseCurriculumCsv é executado
Então cada linha lógica é preservada e seus objetos são divididos via splitObjetoItems.
```

## Rastreabilidade de Código
- `src/data/parseCurriculum.ts`, `src/data/curriculumData.ts`, `src/data/curriculumByDiscipline.json`, `src/components/curriculum/CurriculumViewModal.tsx` 🟢
