# Fluxograma Detalhado — `diary.checkDueAlarms`

```mermaid
flowchart TD
    A[checkDueAlarms] --> B{config.enabled?}
    B -- Não --> Z[Retorna null]
    B -- Sim --> C[Filtra schedules do dia da semana]
    C --> D[Verifica isSlotLogged contra dailyLogs de hoje]
    D --> E{atEachPeriodEnd e tempo vencido?}
    E -- Sim e não disparado --> F[Marca fired + Retorna FiredDiaryAlarm]
    E -- Não --> G{atFifthPeriodEnd e 5º tempo vencido?}
    G -- Sim e há pendências --> F
    G -- Não --> H{atEndOfDay e hora >= endOfDayTime?}
    H -- Sim e há pendências --> F
    H -- Não --> Z
```
