# ERD Completo do Banco de Dados — `gestao-documentos-escolas`

**Fonte:** DDL direto (`supabase_setup.sql`, `supabase_complementary_modules.sql`, `supabase_daily_logs_schema.sql`, `supabase_security_lockdown.sql`, `add_bimestre_column.sql`, `update_teacher_profiles_schema.sql`). 🟢

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : "1:1 (trigger on_auth_user_created)"
    PROFILES ||--o{ CUSTOM_FOLDERS : "teacher_id (1:N)"
    PROFILES ||--o{ DOCUMENTS : "teacher_id (1:N)"
    PROFILES ||--o{ DOCUMENTS : "reviewed_by (1:N)"
    DOCUMENT_CATEGORIES ||--o{ DOCUMENTS : "category_id (1:N)"
    CUSTOM_FOLDERS ||--o{ DOCUMENTS : "folder_id (1:N)"
    PROFILES ||--o{ MESSAGES : "sender_id (1:N)"
    PROFILES ||--o{ MESSAGES : "recipient_id (1:N)"
    DOCUMENTS ||--o{ MESSAGES : "document_id (1:N)"
    PROFILES ||--o{ NOTIFICATIONS : "user_id (1:N)"
    PROFILES ||--o{ TEACHER_SCHEDULES : "teacher_id (1:N)"
    PROFILES ||--o{ SCHOOL_EVENTS : "created_by (1:N)"
    PROFILES ||--o{ TEACHER_DAILY_LOGS : "teacher_id (1:N)"

    PROFILES {
        uuid id PK
        text full_name
        text email
        user_role role
        text discipline
        text shift
        int birth_day
        int birth_month
        text schedule_file_url
        text phone
        boolean is_active
    }
    DOCUMENT_CATEGORIES {
        uuid id PK
        text name
        text description
        int deadline_day
        text bimestre
        boolean is_active
    }
    CUSTOM_FOLDERS {
        uuid id PK
        uuid teacher_id FK
        text name
        text color
    }
    DOCUMENTS {
        uuid id PK
        uuid teacher_id FK
        uuid category_id FK
        uuid folder_id FK
        text title
        text description
        text file_url
        text file_name
        bigint file_size
        document_status status
        text feedback
        uuid reviewed_by FK
    }
    MESSAGES {
        uuid id PK
        uuid sender_id FK
        uuid recipient_id FK
        uuid document_id FK
        text content
        boolean read
    }
    NOTIFICATIONS {
        uuid id PK
        uuid user_id FK
        text title
        text message
        notification_type type
        boolean read
    }
    TEACHER_SCHEDULES {
        uuid id PK
        uuid teacher_id FK
        int day_of_week
        int period
        text start_time
        text end_time
        text class_name
        text subject
    }
    SCHOOL_EVENTS {
        uuid id PK
        text title
        text description
        date event_date
        text event_type
        uuid created_by FK
    }
    BIRTHDAYS {
        uuid id PK
        text name
        int birth_day
        int birth_month
        text role_or_class
    }
    TEACHER_DAILY_LOGS {
        uuid id PK
        uuid teacher_id FK
        date date
        text turma
        text activities_today
        text classwork
        text homework
    }
    SCHOOL_SECURITY_SETTINGS {
        text id PK
        text school_name
        text invite_code
    }
```
