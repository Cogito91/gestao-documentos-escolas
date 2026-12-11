# ERD Completo (Visão Arquitetural) — `gestao-documentos-escolas`

Veja os detalhes completos de colunas, constraints e triggers em [`database/erd.md`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/_reversa_sdd/database/erd.md) e [`database/data-dictionary.md`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/_reversa_sdd/database/data-dictionary.md).

```mermaid
erDiagram
    PROFILES ||--o{ DOCUMENTS : "envia"
    PROFILES ||--o{ DOCUMENTS : "revisa"
    DOCUMENT_CATEGORIES ||--o{ DOCUMENTS : "classifica"
    CUSTOM_FOLDERS ||--o{ DOCUMENTS : "organiza"
    PROFILES ||--o{ CUSTOM_FOLDERS : "possui"
    PROFILES ||--o{ MESSAGES : "envia/recebe"
    DOCUMENTS ||--o{ MESSAGES : "referencia"
    PROFILES ||--o{ NOTIFICATIONS : "recebe"
    PROFILES ||--o{ TEACHER_SCHEDULES : "tem_horarios"
    PROFILES ||--o{ SCHOOL_EVENTS : "cria"
    PROFILES ||--o{ TEACHER_DAILY_LOGS : "registra"
```
