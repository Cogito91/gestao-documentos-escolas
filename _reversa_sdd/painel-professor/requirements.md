# Painel do Professor (`painel-professor`)

## Visão Geral
Dashboard principal do docente (`ProfessorDashboard`), exibindo progresso de entregas por bimestre, pastas personalizadas, acesso aos modais de documentos especiais, ocorrências, diário de bordo, calendário, matriz curricular, mapa de sala e grade horária. 🟢

## Responsabilidades
- Exibir barra de progresso e pendências do bimestre selecionado (`selectedBimestre`). 🟢
- Organizar entregas regulares em pastas personalizadas (`custom_folders`). 🟢
- Disparar celebração visual e sonora (Web Audio API) ao atingir 100% das entregas do bimestre. 🟢
- Executar monitoramento periódico (20s) dos alarmes do Diário de Bordo (`diaryAlarmService.checkDueAlarms`). 🟢
- Exibir grade horária semanal com destaque de ⭐ para turmas regentes e histórico de ocorrências por aluno. 🟢

## Regras de Negócio
- Separação estrita entre documentos regulares (`!special_kind || special_kind === 'regular'`) e especiais (`emergencial`, `atestado`, `ocorrencia`) (`ProfessorDashboard.tsx:162-165`). 🟢
- A celebração sonora dispara apenas na transição de incompleto para completo (`!wasUpToDateRef.current && isUpToDate`) ou com flag `hyperframes_just_uploaded === '1'` (`ProfessorDashboard.tsx:300-326`). 🟢
- Se `totalCategories === 0` no bimestre, `isUpToDate` é `false` (evita celebração falsa quando não há obrigações) (`ProfessorDashboard.tsx:294`). 🟢

## Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de Aceite |
|---|---|---|---|
| RF-01 | Progresso documental por bimestre e envio direto por categoria | Must | `progressPercent` atualizado e `UploadModal` abre pré-preenchido 🟢 |
| RF-02 | Gerenciamento de pastas customizadas | Should | Professor cria pasta e filtra seus documentos 🟢 |
| RF-03 | Celebração sonora e visual ao concluir bimestre | Could | Toca acorde Dó5-Mi5-Sol5-Dó6 e exibe estrela por 3,8s 🟢 |
| RF-04 | Verificador de alarmes do Diário de Bordo a cada 20s | Should | Exibe banner e notificação quando há aula vencida sem registro 🟢 |

## Critérios de Aceitação

```gherkin
Dado que faltam 1 de 4 documentos no 1º Bimestre
Quando o professor envia o último documento obrigatório
Então progressPercent atinge 100%, isUpToDate torna-se true e a celebração com som é exibida.

Dado que o bimestre não possui categorias cadastradas
Quando o professor acessa o painel
Então a celebração de "Tudo em dia" não é disparada automaticamente.
```

## Rastreabilidade de Código
- `src/components/dashboard/ProfessorDashboard.tsx` 🟢
