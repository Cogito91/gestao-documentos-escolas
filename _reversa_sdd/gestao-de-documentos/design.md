# Gestão de Documentos, Design Técnico

## Interface

| Símbolo | Assinatura | Retorno | Observação |
|---|---|---|---|
| `storageService.uploadDocumentFile` | `(userId: string, file: File)` | `Promise<{ path: string; publicUrl: string }>` | Sanitiza nome, sobe no bucket `school-documents`, gera Signed URL 1 ano 🟢 |
| `documentService.getDocuments` | `(filters?)` | `Promise<SchoolDocument[]>` | Join com `teacher`, `category`, `folder`, `reviewer` + `normalizeDocument` 🟢 |
| `documentService.createDocument` | `(doc)` | `Promise<SchoolDocument>` | Insere com `status: 'pendente'` (ou `sim_uploaded_documents_v1`) 🟢 |
| `documentService.reviewDocument` | `(documentId, reviewerId, status, feedback?)` | `Promise<SchoolDocument>` | Atualiza revisão e feedback 🟢 |
| `documentService.updateDocument` | `(documentId, updates)` | `Promise<SchoolDocument>` | Atualiza e reseta `status: 'pendente'` 🟢 |
| `documentService.deleteDocument` | `(documentId)` | `Promise<void>` | Exclui documento pendente 🟢 |

## Fluxo Principal
1. No `UploadModal`, professor escolhe arquivo, categoria, pasta e bimestre; `storageService` faz upload e retorna `publicUrl`. 🟢
2. `encodeDocumentDescription` anexa `[bimestre]` e `[EVIDENCIAS:JSON]` à descrição e `documentService.createDocument` grava na tabela `documents`. 🟢
3. Na coordenação, `ReviewModal` exibe metadados, preview (imagem/`iframe` PDF) e botões **Devolver com Ajustes** / **Aprovar Documento**. 🟢
4. Ao confirmar revisão, `documentService.reviewDocument` persiste e `notificationService.createNotification` notifica o professor. 🟢

## Fluxos Alternativos
- **Modo Simulação (`sim-*`):** `storageService` retorna `URL.createObjectURL(file)` e `documentService` persiste em `localStorage` (`sim_uploaded_documents_v1` e `sim_reviewed_documents_v1`). 🟢
- **PDF externo / mobile no `ReviewModal`:** Quando não é embeddable ou em telas `< sm`, exibe card clicável para abrir em nova aba (`ReviewModal.tsx:178-211`). 🟢

## Dependências
- `supabaseClient`, `utils.ts` (`normalizeDocument`, `encodeDocumentDescription`, `encodeSpecialDocumentDescription`), `notificationService`. 🟢

## Riscos e Lacunas
- 🟡 URLs assinadas de 1 ano expirarão após 365 dias se o documento não for reassinado via `storageService.getDownloadUrl()`.
