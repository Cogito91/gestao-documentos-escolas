# ADR-001: Sincronização Híbrida Offline-First (localStorage + Supabase)

**Status:** Aceito (implementado) 🟢
**Evidências:** `teacherCalendarService.ts`, `classroomService.ts`, `pedagogicalService.ts`

## Contexto
Professores e pedagogas utilizam o aplicativo em celulares dentro de escolas com conectividade instável, e nem todas as tabelas complementares (`teacher_daily_logs`, `teacher_schedules`, `school_events`) estavam garantidas no banco em todas as implantações.

## Decisão
Adotar estratégia **offline-first**: todas as leituras e gravações do Diário de Bordo, Calendário do Professor e Mapeamento de Salas passam primeiro pelo `localStorage` e sincronizam em segundo plano com o Supabase (tabela dedicada quando existir + snapshot JSON na tabela `messages` com tags `<!--..._SYNC_v1-->`).

## Alternativas consideradas
1. **Exigir 100% online via Supabase REST:** Rejeitada por risco de perda de registros em salas sem sinal de internet.
2. **IndexedDB com fila de sync complexa:** Rejeitada para manter simplicidade de manutenção e compatibilidade rápida.

## Consequências
- **Positivas:** Resposta instantânea na UI e funcionamento contínuo offline.
- **Negativas:** Payloads de sync na tabela `messages` precisam ser filtrados nas listagens de chat (`messageService.ts:51-53`) e o `localStorage` possui limite de cota (~5 MB).
