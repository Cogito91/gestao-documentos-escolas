# Mensagens, Notificações e Aniversários, Tarefas de Implementação

## Tarefas
- [ ] T-01, Implementar `messageService` com filtro de sync tags e cache local de leitura
  - Origem no legado: `src/services/messageService.ts:6-93` | Critério de pronto: Mensagens técnicas ocultadas e leitura persistente | Confiança: 🟢
- [ ] T-02, Implementar `notificationService` e `browserNotifications`
  - Origem no legado: `src/services/notificationService.ts`, `src/lib/browserNotifications.ts` | Critério de pronto: Notificações in-app e SW funcionando | Confiança: 🟢
- [ ] T-03, Implementar `MessagesModal`, `UnreadMessageNotification` e `BirthdaysModal`
  - Origem no legado: `src/components/messages/`, `src/components/birthdays/BirthdaysModal.tsx` | Critério de pronto: UI de chat, alerta e aniversários operacionais | Confiança: 🟢

## Tarefas de Teste
- [ ] TT-01, Testar filtro de `<!--TEACHER_CALENDAR_SYNC` em `getMessages`
