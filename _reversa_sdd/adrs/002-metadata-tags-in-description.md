# ADR-002: Codificação de Metadados Estruturados em Campos Texto (`description`)

**Status:** Aceito (implementado) 🟢
**Evidências:** `src/lib/utils.ts:30-180`, `add_bimestre_column.sql`

## Contexto
Novos requisitos pedagógicos (bimestre, exigência de evidências fotográficas, lista de evidências, datas de atestado/emergencial e dados de ocorrências disciplinares) surgiram mais rápido do que a aplicação de migrations DDL no Supabase.

## Decisão
Serializar metadados opcionais como tags estruturadas dentro de `description` (`[EXIGE_EVIDENCIA]`, `[BIMESTRE:...]`, `[EVIDENCIAS:JSON]`, `[TIPO_ESPECIAL:JSON]`) e reconstruir os campos tipados em memória via `normalizeCategory()` e `normalizeDocument()`.

## Alternativas consideradas
1. **Bloquear deploy até rodar ALTER TABLE manual no Supabase SQL Editor:** Rejeitada por travar entregas rápidas da escola.

## Consequências
- **Positivas:** Retrocompatibilidade imediata mesmo em bancos sem as colunas novas.
- **Negativas:** Dificulta queries SQL diretas por `special_kind` ou `student_name` no Postgres até que essas colunas sejam promovidas a colunas nativas.
