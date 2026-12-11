# Currículo e Disciplinas, Design Técnico

## Interface
- `parseCurriculumCsv(csvText: string): RawCurriculumRow[]` (`parseCurriculum.ts:43`) 🟢
- `splitObjetoItems(rawText: string): string[]` (`parseCurriculum.ts:18`) 🟢
- `CurriculumViewModal({ isOpen, onClose, userDiscipline?, restrictToUserDiscipline?, onRefreshCalendar?, standalone? })` 🟢

## Fluxo Principal
1. `CurriculumViewModal` carrega `curriculumByDiscipline` (`curriculumData.ts`) e aplica metadados visuais (`disciplineMeta`, `DISCIPLINE_ABBR`, `TIPO_COLETA_STYLES`). 🟢
2. Usuário filtra por disciplina, ano, bimestre e busca textual, selecionando `SelectedKnowledgeObject[]`. 🟢
3. Ao agendar atividade/avaliação, grava no `localStorage` e dispara `onRefreshCalendar()`. 🟢
