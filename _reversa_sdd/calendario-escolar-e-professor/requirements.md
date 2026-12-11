# Calendário Escolar e do Professor (`calendario-escolar-e-professor`)

## Visão Geral
Integra o Calendário Oficial Escolar (SEMED Manaus 2026 + eventos criados pela Pedagoga em `SchoolCalendarModal`) com o Calendário Interativo do Professor (`TeacherCalendarModal`), oferecendo visão anual/mensal/lista, anotações por desenho à mão livre com zoom/pinça e sincronização offline-first. 🟢

## Responsabilidades
- Exibir eventos oficiais SEMED 2026 mesclados sem duplicação com eventos da escola (`pedagogicalService.getSchoolEvents`). 🟢
- Permitir à Pedagoga criar eventos com figurinhas, formatação rich-text sanitizada e ditado por voz (`SchoolCalendarModal`). 🟢
- Permitir ao professor visualizar prazos, eventos, avaliações e atividades, desenhar sobre o mês (canvas 2x), aplicar zoom/pinça/pan e adicionar atividades/avaliações ao clicar em uma data (`TeacherCalendarModal`). 🟢
- Sincronizar dados locais (`localStorage`) com o Supabase (`teacherCalendarService`). 🟢

## Regras de Negócio
- Eventos oficiais SEMED são protegidos contra exclusão pela UI (`isSemedOfficialEvent`). 🟢
- Gestos de scroll horizontal/vertical ou pinça de 2 dedos não devem abrir o modal de dia acidentalmente (`touchDragRef`, `lastZoomGestureTimeRef`). 🟢
- Ao clicar em uma data no `TeacherCalendarModal`, o modal abre na aba `'view'` (exibindo eventos existentes) com aba `'add'` para criar atividade/avaliação. 🟢

## Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de Aceite |
|---|---|---|---|
| RF-01 | Calendário Escolar anual/mensal/lista com eventos SEMED + escola | Must | Eventos mesclados por `date::title` sem duplicatas 🟢 |
| RF-02 | Calendário do Professor com modo desenho (canvas 2x) e zoom/pan | Should | Desenho salvo por ano/mês em `localStorage`; topo recolhe no modo desenho 🟢 |
| RF-03 | Sincronização offline-first com Supabase | Must | `syncFromCloud` mescla por `updatedAt` mais recente 🟢 |

## Critérios de Aceitação

```gherkin
Dado que o professor faz um gesto de pinça com dois dedos no TeacherCalendarModal
Quando solta os dedos da tela
Então o zoom é aplicado sem abrir o modal de seleção de data.

Dado que a Pedagoga cadastra um evento escolar com título e descrição
Quando salva o formulário
Então o evento aparece no calendário escolar e no calendário dos professores.
```

## Rastreabilidade de Código
- `src/services/teacherCalendarService.ts`, `src/components/calendar/SchoolCalendarModal.tsx`, `src/components/calendar/TeacherCalendarModal.tsx`, `src/data/semedCalendar2026.ts` 🟢
