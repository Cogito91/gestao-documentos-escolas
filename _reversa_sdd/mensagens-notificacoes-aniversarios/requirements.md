# Mensagens, Notificações e Aniversários (`mensagens-notificacoes-aniversarios`)

## Visão Geral
Gerencia a comunicação direta entre Pedagoga e Professores (`MessagesModal`), notificações in-app e push do navegador/PWA (`notificationService`, `browserNotifications`) e o mural de aniversariantes da escola (`BirthdaysModal`). 🟢

## Responsabilidades
- Enviar e listar mensagens privadas filtrando payloads técnicos de sincronização (`messageService`). 🟢
- Manter controle redundante de leitura (`read_message_ids_${userId}` + Supabase `read = true`). 🟢
- Criar e listar notificações (`document_status`, `new_message`, `deadline_warning`, `system`) e disparar alertas via Service Worker (`browserNotifications`). 🟢
- Exibir aniversariantes do dia e do mês (`BirthdaysModal`). 🟢

## Regras de Negócio
- Mensagens com prefixo `<!--TEACHER_CALENDAR_SYNC` são filtradas da caixa de entrada (`messageService.ts:51-53`). 🟢
- Em ambiente simulado (`sim-*`), `notificationService` retorna objetos em memória sem chamar o Supabase (`notificationService.ts:7-9,30-41`). 🟢
- Push notifications priorizam `ServiceWorkerRegistration.showNotification` para funcionar em Android/PWA (`browserNotifications.ts:40-46`). 🟢

## Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de Aceite |
|---|---|---|---|
| RF-01 | Chat direto entre Pedagoga e Professor com marcação de leitura | Must | Mensagem persistida e badge de não lidas atualizado 🟢 |
| RF-02 | Notificações in-app e push do navegador/PWA | Should | Dispara notificação na revisão e cobrança de prazos 🟢 |
| RF-03 | Mural de aniversariantes | Could | Destaca aniversariantes do dia e do mês atual 🟢 |

## Critérios de Aceitação

```gherkin
Dado que existem mensagens técnicas com prefixo "<!--TEACHER_CALENDAR_SYNC" na tabela messages
Quando messageService.getMessages é executado
Então essas mensagens são filtradas e não aparecem no chat do usuário.
```

## Rastreabilidade de Código
- `src/services/messageService.ts`, `src/services/notificationService.ts`, `src/lib/browserNotifications.ts`, `src/components/messages/*`, `src/components/birthdays/BirthdaysModal.tsx` 🟢
