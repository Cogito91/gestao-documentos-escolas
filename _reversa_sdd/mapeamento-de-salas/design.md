# Mapeamento de Salas, Design Técnico

## Interface
- `classroomService`: `getLocalConfig()`, `saveLocalConfig()`, `fetchConfig()`, `saveConfig()`, `setRegent()`, `removeRegent()`, `addStudentObservation()`, `removeStudentObservation()`. 🟢
- `ClassroomMappingModal({ isOpen, onClose, currentUser, isPedagoga?, teachers? })` 🟢

## Fluxo Principal
1. Carrega `getLocalConfig()` e busca atualização mais recente em `messages` (`SYNC_TAG = '<!--CLASSROOM_MAPPING_SYNC_v1-->'`). 🟢
2. Ao mover carteiras/objetos ou editar assentos, atualiza `config.layouts[selectedClass]` e chama `saveConfig()`. 🟢
3. Integra com `OccurrenceModal` para lançar ocorrência já pré-preenchida com `initialStudentName`. 🟢
