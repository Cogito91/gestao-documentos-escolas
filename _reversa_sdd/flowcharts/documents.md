# Fluxograma — Módulo `documents`

```mermaid
flowchart TD
    A[Professor escolhe tipo de entrega] --> B{Tipo?}
    B -- Documento Regular --> C[UploadModal]
    B -- Emergencial / Atestado --> D[SpecialDocumentModal]
    B -- Ocorrência de Aluno --> E[OccurrenceModal]
    C --> F{Arquivo <= 10MB e formato válido?}
    F -- Não --> G[Exibe erro de validação]
    F -- Sim --> H{Categoria exige evidência?}
    H -- Sim e sem evidências --> G
    H -- OK --> I[storageService.uploadDocumentFile]
    D --> I
    I --> J[documentService.createDocument status='pendente']
    E --> J
    J --> K[Pedagoga abre ReviewModal]
    K --> L{Decisão?}
    L -- Aprovar --> M[status='aprovado' + Notificação]
    L -- Devolver --> N{Feedback preenchido?}
    N -- Não --> O[Exige parecer]
    N -- Sim --> P[status='devolvido' + Notificação]
    P --> Q[Professor edita/reenvia -> status='pendente']
```
