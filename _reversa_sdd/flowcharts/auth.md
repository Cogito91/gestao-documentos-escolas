# Fluxograma — Módulo `auth`

```mermaid
flowchart TD
    A[Início do App] --> B{sessionStorage tem app_simulation_mode?}
    B -- Sim --> C[applySimulationProfile: pedagoga ou ingles_manha]
    B -- Não --> D[supabase.auth.getSession]
    D --> E{Sessão ativa?}
    E -- Não --> F[Exibe AuthModal: Login ou Cadastro]
    E -- Sim --> G[fetchProfile em profiles]
    G --> H{is_active == true?}
    H -- Não --> I[Exibe PendingApprovalScreen]
    H -- Sim --> J{role?}
    J -- pedagoga / admin --> K[PedagogaDashboard]
    J -- professor --> L[ProfessorDashboard]
    F -- Login --> M[authService.signIn] --> D
    F -- Cadastro --> N[authService.signUp com role=professor e is_active=false] --> I
```
