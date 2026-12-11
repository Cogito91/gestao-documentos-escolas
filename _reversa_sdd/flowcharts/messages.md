# Fluxograma — Módulo `messages`

```mermaid
flowchart TD
    A[MessagesModal / UnreadMessageNotification] --> B[messageService.getMessages]
    B --> C[Filtra mensagens técnicas de sync]
    C --> D[Exibe conversas e badge de não lidas]
    D --> E[Ao abrir conversa -> messageService.markAsRead]
    F[notificationService] --> G[Notificações in-app + browserNotifications via SW]
```
