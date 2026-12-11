# Gestão de Documentos (`gestao-de-documentos`)

## Visão Geral
Gerencia o ciclo completo de documentos escolares enviados pelos professores (regulares, atividades emergenciais, atestados/declarações e ocorrências disciplinares), incluindo upload no Supabase Storage, pastas personalizadas, revisão com parecer pedagógico pela Pedagoga e notificações automáticas. 🟢

## Responsabilidades
- Realizar upload de arquivos e evidências para o bucket `school-documents` com URLs assinadas de 1 ano (`storageService`). 🟢
- Criar, listar, atualizar (reenvio) e excluir documentos na tabela `documents` (`documentService`). 🟢
- Permitir criação de pastas personalizadas (`custom_folders`) pelos professores. 🟢
- Permitir que a Pedagoga aprove ou devolva documentos com parecer obrigatório e pré-visualização inline de imagens e PDFs (`ReviewModal`). 🟢
- Suportar fluxos especiais: Atividades Emergenciais, Atestados (`SpecialDocumentModal`) e Ocorrências (`OccurrenceModal`). 🟢

## Regras de Negócio
- Tamanho máximo por arquivo: **10 MB**; extensões aceitas no upload regular: `.pdf`, `.doc`, `.docx`, `.xls`, `.xlsx`, `.png`, `.jpg`, `.jpeg`, `.webp` (`UploadModal.tsx:122-134`). 🟢
- Categorias com `requires_evidence = true` exigem ao menos 1 arquivo de evidência em novos envios (`UploadModal.tsx:163`). 🟢
- Todo documento novo ou atualizado inicia/retorna com `status = 'pendente'` (`documentService.ts:115,236`). 🟢
- Devolução pela Pedagoga exige `feedback` preenchido (`ReviewModal.tsx:39`). 🟢
- Ocorrências não fazem upload físico; registram `file_url = 'ocorrencia://registro-interno'` (`OccurrenceModal.tsx:177`). 🟢
- Metadados de bimestre, evidências e tipos especiais são serializados em `description` (`utils.ts:76-180`). 🟢

## Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de Aceite |
|----|-----------|-----------|-------------------|
| RF-01 | Upload de documento regular com rascunho automático | Must | Arquivo salvo no Storage e linha criada em `documents` com status `'pendente'` 🟢 |
| RF-02 | Revisão pedagógica (aprovar ou devolver com parecer) | Must | Status atualizado e notificação criada para o professor 🟢 |
| RF-03 | Pré-visualização de imagem e PDF no `ReviewModal` | Should | Imagem inline e PDF em `iframe` (desktop) ou card (mobile) 🟢 |
| RF-04 | Envio de Atividade Emergencial e Atestado com datas/períodos | Should | Título gerado automaticamente e metadados em `[TIPO_ESPECIAL:...]` 🟢 |
| RF-05 | Registro de Ocorrência disciplinar com ditado por voz | Should | Registro salvo sem arquivo físico e visível na aba Ocorrências 🟢 |

## Requisitos Não Funcionais

| Tipo | Requisito inferido | Evidência no código | Confiança |
|---|---|---|---|
| Segurança | URLs assinadas de 1 ano no Storage e isolamento RLS por `teacher_id` | `storageService.ts:30-32`, `supabase_setup.sql:218-248` | 🟢 |
| Usabilidade | Salvamento automático de rascunho em `sessionStorage` (`upload_modal_draft_v2`) | `UploadModal.tsx:101-111` | 🟢 |

## Critérios de Aceitação

```gherkin
Dado que o professor seleciona um arquivo PDF <= 10 MB e preenche o título
Quando envia o formulário no UploadModal
Então o arquivo é enviado ao bucket "school-documents" e o documento é criado com status "pendente".

Dado que a Pedagoga clica em "Devolver com Ajustes" sem preencher o parecer
Quando confirma a ação no ReviewModal
Então o sistema bloqueia o envio e solicita a descrição do motivo da devolução.
```

## Prioridade (MoSCoW)

| Requisito | MoSCoW | Justificativa |
|---|---|---|
| RF-01 Upload e criação de documento | Must | Função central da plataforma 🟢 |
| RF-02 Revisão pedagógica | Must | Fluxo principal de aprovação escolar 🟢 |
| RF-03 Pré-visualização no ReviewModal | Should | Agiliza conferência sem download obrigatório 🟢 |
| RF-04 / RF-05 Especiais e Ocorrências | Should | Atendem rotinas pedagógicas complementares 🟢 |

## Rastreabilidade de Código

| Arquivo | Função / Classe | Cobertura |
|---|---|---|
| `src/services/documentService.ts` | `documentService` | 🟢 |
| `src/services/storageService.ts` | `storageService` | 🟢 |
| `src/components/documents/UploadModal.tsx` | `UploadModal` | 🟢 |
| `src/components/documents/ReviewModal.tsx` | `ReviewModal` | 🟢 |
| `src/components/documents/SpecialDocumentModal.tsx` | `SpecialDocumentModal` | 🟢 |
| `src/components/documents/OccurrenceModal.tsx` | `OccurrenceModal` | 🟢 |
| `src/components/documents/DocumentThumbnail.tsx` | `DocumentThumbnail` | 🟢 |
