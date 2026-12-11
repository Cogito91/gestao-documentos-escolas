# Mensagens, Notificações e Aniversários, Design Técnico

## Interface
- `messageService`: `getMessages(otherUserId?)`, `sendMessage(senderId, recipientId, content, documentId?)`, `markAsRead(messageIds, userId?)`, `isMessageRead(msg, userId?)`. 🟢
- `notificationService`: `getNotifications(userId)`, `createNotification(userId, title, message, type?, linkUrl?)`, `markAsRead(id)`, `markAllAsRead(userId)`. 🟢
- `browserNotifications`: `isNotificationSupported()`, `getNotificationPermission()`, `requestBrowserNotificationPermission()`, `sendBrowserNotification(title, body, tag?)`. 🟢

## Fluxo Principal
1. `App.tsx` carrega mensagens e notificações iniciais e mantém `unreadMessagesCount` sincronizado com `isMessageRead`. 🟢
2. Ao abrir conversa em `MessagesModal`, `markAsRead` grava os IDs no `localStorage` e atualiza `read = true` no Supabase. 🟢
3. `sendBrowserNotification` verifica permissão `'granted'`, tenta `serviceWorker.getRegistration()` e faz fallback para `new Notification()`. 🟢
