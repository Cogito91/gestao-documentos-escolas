# Mapeamento de Salas (`mapeamento-de-salas`)

## Visão Geral
Permite montar o mapa visual de carteiras de cada turma (`6º` ao `9º Ano` e `EJA`), posicionar lousa, mesa do professor e porta, registrar observações por aluno, lançar ocorrências integradas e definir o professor regente de cada turma. 🟢

## Responsabilidades
- Persistir `ClassRegentsConfig` (`regents` + `layouts`) em `localStorage` e sincronizar via tabela `messages` (`<!--CLASSROOM_MAPPING_SYNC_v1-->`). 🟢
- Permitir arrastar alunos entre assentos (`r-c`) em desktop e dispositivos touch (`ClassroomMappingModal`). 🟢
- Permitir à Pedagoga definir/remover o professor regente de cada turma (`setRegent` / `removeRegent`). 🟢
- Exibir observações e ocorrências disciplinares vinculadas ao aluno selecionado. 🟢

## Regras de Negócio
- Layout padrão de uma nova turma é `5` linhas × `6` colunas (`classroomService.ts:60-61,134-135`). 🟢
- Observações por aluno são indexadas pelo nome normalizado em minúsculas (`studentName.trim().toLowerCase()`) (`classroomService.ts:168`). 🟢

## Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de Aceite |
|---|---|---|---|
| RF-01 | Grade visual de assentos com drag-and-drop desktop e touch | Must | Troca de assento persiste no layout da turma 🟢 |
| RF-02 | Definição de professor regente pela Pedagoga | Must | Regência salva em `config.regents` e refletida com ⭐ na grade horária 🟢 |
| RF-03 | Observações e ocorrências por aluno | Should | Histórico exibido no modal do aluno 🟢 |

## Critérios de Aceitação

```gherkin
Dado que a Pedagoga atribui um professor como regente do "8º Ano A"
Quando salva a configuração no classroomService
Então config.regents["8º Ano A"] é persistido localmente e sincronizado no Supabase.
```

## Rastreabilidade de Código
- `src/services/classroomService.ts`, `src/components/classroom/ClassroomMappingModal.tsx` 🟢
