# Fluxograma — Módulo `calendar`

```mermaid
flowchart TD
    A[Calendários] --> B[SchoolCalendarModal: Eventos SEMED + Escola]
    A --> C[TeacherCalendarModal: Prazos + Avaliações + Atividades + Desenho]
    B --> D[pedagogicalService.getSchoolEvents]
    C --> E[teacherCalendarService.getLocalData + syncFromCloud]
    C --> F{Modo ativo?}
    F -- Caneta --> G[Canvas 2x salvo em localStorage por ano/mês]
    F -- Zoom/Pinça --> H[Transform scale/tx/ty com proteção contra clique acidental]
    F -- Dia clicado --> I[Abas: Visualizar eventos/prazos ou Adicionar atividade/avaliação]
```
