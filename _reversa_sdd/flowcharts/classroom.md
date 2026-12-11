# Fluxograma — Módulo `classroom`

```mermaid
flowchart TD
    A[ClassroomMappingModal] --> B[classroomService.fetchConfig]
    B --> C[Exibe grade de carteiras rows x cols + objetos da sala]
    C --> D{Ação?}
    D -- Arrastar aluno --> E[Troca assento r-c entre carteiras]
    D -- Clicar aluno --> F[Abre observações ou lança Ocorrência]
    D -- Pedagoga define regente --> G[setRegent -> salva local + sync messages]
```
