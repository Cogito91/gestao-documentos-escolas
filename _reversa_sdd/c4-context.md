# Diagrama C4 — Contexto (Nível 1)

```mermaid
flowchart TB
    Pedagoga["👩‍🏫 Pedagoga / Admin\n(Coordenação Escolar)"]
    Professor["👨‍🏫 Professor(a)\n(Docente da Escola)"]
    Sistema["🏫 Plataforma de Gestão Pedagógica\n(React SPA / PWA / Android)"]
    Supabase["☁️ Supabase\n(Auth, Postgres RLS, Storage)"]
    SEMED["📅 Dados Oficiais SEMED\n(Calendário 2026 & Matriz Curricular)"]

    Pedagoga -- "Aprova cadastros, define prazos, revisa documentos (HTTPS)" --> Sistema
    Professor -- "Envia documentos, lança diário, ocorrências e horários (HTTPS)" --> Sistema
    Sistema -- "Autenticação, SQL/RLS e Upload de Arquivos (HTTPS/REST)" --> Supabase
    SEMED -- "Embutido no bundle (TS/JSON)" --> Sistema
```
