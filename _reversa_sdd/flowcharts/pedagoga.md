# Fluxograma — Módulo `pedagoga`

```mermaid
flowchart TD
    A[PedagogaDashboard] --> B[Seleciona Bimestre e Aba]
    B --> C{Aba ativa?}
    C -- matrix --> D[Matriz de entregas por professor x categoria]
    C -- inadimplentes --> E[Lista professores com categorias pendentes]
    C -- emergency/certificates/occurrences --> F[Listas filtradas por special_kind]
    A --> G[Aprovar/Bloquear Professor -> authService.setTeacherActiveStatus]
    A --> H[Configurações -> SettingsModal: Código de Convite + Categorias]
    A --> I[Gestão de Professores -> TeacherManagerModal: Dados + Grade Horária + Regência]
```
