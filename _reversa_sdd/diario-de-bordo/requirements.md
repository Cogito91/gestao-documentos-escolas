# Diário de Bordo (`diario-de-bordo`)

## Visão Geral
Permite ao professor registrar diariamente o conteúdo ministrado (`activitiesToday`), tarefa de sala (`classwork`), tarefa de casa (`homework`) e planejamento da próxima aula (`nextLessonPlan`) por turma e tempo de aula, com histórico por turma, importação da Matriz Curricular e alarmes sonoros automáticos. 🟢

## Responsabilidades
- Exibir visão mensal/semanal dos tempos de aula (da grade + avulsos) e histórico filtrado por turma (`DiarioDeBordoModal`). 🟢
- Permitir criar, editar e excluir registros (`DailyLogEntry`) sincronizados via `teacherCalendarService`. 🟢
- Importar objetos de conhecimento da Matriz Curricular diretamente para o formulário e suportar ditado por voz. 🟢
- Configurar e disparar alarmes de lembrete (fim de cada tempo, fim do 5º tempo ou fim do expediente) com 5 opções de som via Web Audio API (`diaryAlarmService`). 🟢

## Regras de Negócio
- Alarmes só disparam para aulas do dia da semana atual cujo registro ainda não exista em `dailyLogs` (`diaryAlarmService.ts:211-238`). 🟢
- Cada alarme dispara no máximo uma vez por dia por chave (`diary_alarms_fired_${dateStr}`) (`diaryAlarmService.ts:70-87`). 🟢
- Identificação única de registro combina `id` ou `${date}_${turma}_${period}` (`teacherCalendarService.ts:49-52`). 🟢

## Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de Aceite |
|---|---|---|---|
| RF-01 | Lançamento, edição e exclusão de Diário de Bordo por turma/tempo | Must | Registro salvo local e sincronizado com nuvem 🟢 |
| RF-02 | Histórico por turma | Should | Lista registros anteriores ordenados para consulta rápida 🟢 |
| RF-03 | Alarmes configuráveis com síntese sonora | Should | Dispara no máximo 1x/dia para tempos não lançados 🟢 |

## Critérios de Aceitação

```gherkin
Dado que o alarme está ativado para "atFifthPeriodEnd" e há aulas do dia sem registro no Diário
Quando o relógio atinge o horário do 5º tempo
Então checkDueAlarms retorna FiredDiaryAlarm e toca o som configurado.

Dado que todas as aulas do dia já foram registradas no Diário de Bordo
Quando checkDueAlarms é executado
Então nenhum alarme é disparado.
```

## Rastreabilidade de Código
- `src/components/diary/DiarioDeBordoModal.tsx`, `src/services/diaryAlarmService.ts` 🟢
