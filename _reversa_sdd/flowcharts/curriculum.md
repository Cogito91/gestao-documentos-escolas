# Fluxograma — Módulo `curriculum`

```mermaid
flowchart TD
    A[rawCurriculumCsv / curriculumByDiscipline.json] --> B[parseCurriculumCsv]
    B --> C[Normaliza Ano, Bimestre, Componente e splitObjetoItems]
    C --> D[CurriculumViewModal]
    D --> E[Filtro por Disciplina, Ano, Bimestre e Busca]
    E --> F[Seleção de Objetos de Conhecimento]
    F --> G[Agendar Atividade/Avaliação no Calendário]
```
