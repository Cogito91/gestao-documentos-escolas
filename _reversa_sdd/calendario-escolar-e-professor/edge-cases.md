# Calendário Escolar e do Professor, Casos Extremos

- **EC-01 — Desenho no canvas em telas de alta densidade:** Canvas é dimensionado em `2x` (`offsetWidth * 2`, `offsetHeight * 2`) para não pixelar ao aplicar zoom (`TeacherCalendarModal.tsx:143-144`). 🟢
- **EC-02 — Gesto de dois dedos (pinça) seguido de toque rápido:** `lastZoomGestureTimeRef` bloqueia abertura do dia logo após o término do gesto (`TeacherCalendarModal.tsx:106`). 🟢
- **EC-03 — Usuário offline ao salvar evento escolar:** `pedagogicalService.addSchoolEvent` faz fallback automático para `localStorage` (`local_school_events_v1`) (`pedagogicalService.ts:282-298`). 🟢
