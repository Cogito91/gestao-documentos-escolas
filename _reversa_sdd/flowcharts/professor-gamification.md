# Fluxograma Detalhado — `professor.gamification`

```mermaid
flowchart TD
    A[Atualiza isUpToDate ou totalCategories] --> B{totalCategories == 0?}
    B -- Sim --> Z[Retorna]
    B -- Não --> C{justUploaded == '1' e isUpToDate?}
    C -- Sim --> D[Limpa flag + showStarCelebration = true]
    C -- Não --> E{wasUpToDateRef era false e agora true?}
    E -- Sim --> D
    E -- Não --> F[Atualiza wasUpToDateRef]
    D --> G[AudioContext toca Dó5-Mi5-Sol5-Dó6]
    G --> H[Fecha celebração após 3800ms]
```
