# Fluxograma — Módulo `diary`

```mermaid
flowchart TD
    A[DiarioDeBordoModal] --> B[Carrega teacher_daily_logs via teacherCalendarService]
    B --> C[Usuário escolhe data e turma/tempo]
    C --> D[Preenche atividades, tarefa sala/casa e próxima aula]
    D --> E[Opcional: importa tópicos da Matriz Curricular ou usa Voz]
    E --> F[Salva em localStorage + sincroniza Supabase]
    A --> G[Configuração de Alarmes -> diaryAlarmService]
```
