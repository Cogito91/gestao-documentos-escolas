# Fluxograma Detalhado — `documents.handleReview`

```mermaid
flowchart TD
    A[Pedagoga clica Aprovar ou Devolver] --> B{status == 'devolvido' e feedback vazio?}
    B -- Sim --> C[Exibe erro: motivo obrigatório]
    B -- Não --> D[documentService.reviewDocument]
    D --> E{Documento simulado sim-*?}
    E -- Sim --> F[Salva em localStorage sim_reviewed_documents_v1]
    E -- Não --> G[UPDATE documents SET status, feedback, reviewed_by, reviewed_at]
    F --> H[notificationService.createNotification para teacher_id]
    G --> H
    H --> I[onSuccess + fecha ReviewModal]
```
