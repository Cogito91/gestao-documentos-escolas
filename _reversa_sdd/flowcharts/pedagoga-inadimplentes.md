# Fluxograma Detalhado — `pedagoga.inadimplentes`

```mermaid
flowchart TD
    A[Filtra bimestreCategories e bimestreDocuments] --> B[Para cada professor em teachers]
    B --> C[Filtra entregas regulares do professor no bimestre]
    C --> D[Compara com bimestreCategories]
    D --> E{Faltam categorias?}
    E -- Sim --> F[Adiciona em inadimplentesList com lista de pendências]
    E -- Não --> G[Professor em dia]
    F --> H[Pedagoga pode clicar Notificar -> createNotification deadline_warning]
```
