# Lacunas e Pontos de Atenção — `gestao-documentos-escolas`

> Gerado pelo Revisor em 2026-12-10 (`doc_level: detalhado`)

## Severidade: Crítico
- Nenhum item crítico sem especificação.

## Severidade: Moderado
1. **RLS aberta em `teacher_daily_logs`** (`supabase_daily_logs_schema.sql:23-32`): políticas usam `USING (true)`. Recomenda-se restringir a usuários aprovados (`is_approved_user()`). 🟡
2. **Exposição dos botões de Simulação em produção** (`AuthModal.tsx:448-488`): os botões "Área da Pedagoga" e "Área do Professor" ficam visíveis na tela de login. Avaliar se devem ser ocultados por flag de ambiente. 🟡
3. **Filtro de mensagens de sincronização do Mapa de Salas** (`messageService.ts:51-53`): `getMessages` filtra `<!--TEACHER_CALENDAR_SYNC`, mas não filtra explicitamente `<!--CLASSROOM_MAPPING_SYNC_v1-->`. 🟡

## Severidade: Cosmético / Melhoria
1. **URLs assinadas de 1 ano** (`storageService.ts:32`): documentos com mais de 1 ano precisarão de renovação via `getDownloadUrl()`. 🟡
2. **Ausência de suíte de testes automatizados**: `0` arquivos `*.test.*` / `*.spec.*`. 🟢
