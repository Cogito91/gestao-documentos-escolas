# Fluxograma — Módulo `professor`

```mermaid
flowchart TD
    A[ProfessorDashboard] --> B[Seleciona Bimestre]
    B --> C[Calcula progresso: deliveredCategories / bimestreCategories]
    C --> D{100% entregue?}
    D -- Sim (transição) --> E[Estrela + Acorde Web Audio API]
    A --> F[Abas: A Fazer | Arquivos/Pastas | Emergenciais | Atestados]
    A --> G[Modais: Upload | Ocorrências | Diário de Bordo | Calendário | Matriz | Mapa de Sala]
    A --> H[Polling 20s: diaryAlarmService.checkDueAlarms]
    H --> I{Alarme devido?}
    I -- Sim --> J[Chime + Browser Notification + Banner]
```
