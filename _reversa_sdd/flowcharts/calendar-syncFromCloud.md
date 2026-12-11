# Fluxograma Detalhado — `calendar.syncFromCloud`

```mermaid
flowchart TD
    A[getLocalData do localStorage] --> B[SELECT * FROM teacher_daily_logs]
    B --> C{Sucesso e registros > 0?}
    C -- Sim --> D[Mescla por chave id ou date_turma_period]
    C -- Não --> E[Segue com local]
    D --> F[SELECT última mensagem LIKE TEACHER_CALENDAR_SYNC_v1]
    E --> F
    F --> G{Encontrou snapshot?}
    G -- Sim --> H[Parse JSON e mescla por updatedAt mais recente]
    H --> I[saveLocalData atualizado]
    G -- Não --> J[Retorna dados locais]
```
