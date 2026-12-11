# Análise Técnica Consolidada — `gestao-documentos-escolas`

**Nível de documentação:** `detalhado`
**Escala de confiança:** 🟢 CONFIRMADO | 🟡 INFERIDO | 🔴 LACUNA

---

## Módulo 1: `auth` — Autenticação, Cadastro e Aprovação

**Arquivos principais:**
- [`src/contexts/AuthContext.tsx`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/contexts/AuthContext.tsx)
- [`src/services/authService.ts`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/services/authService.ts)
- [`src/components/auth/AuthModal.tsx`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/components/auth/AuthModal.tsx)
- [`src/components/auth/PendingApprovalScreen.tsx`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/components/auth/PendingApprovalScreen.tsx)

### 1.1 Fluxo de controle e funções principais

- **`AuthProvider` (`AuthContext.tsx:41`)** 🟢
  - Inicializa estado (`user`, `session`, `profile`, `loading`, `simulationMode` lido de `sessionStorage.getItem('app_simulation_mode')`).
  - Se `simulationMode` estiver ativo (`'pedagoga'` ou `'ingles_manha'`), aplica perfil simulado (`applySimulationProfile`) e ignora chamadas reais ao Supabase Auth.
  - Caso contrário, executa `supabase.auth.getSession()` na montagem e registra listener `supabase.auth.onAuthStateChange()`.
  - `fetchProfile(userId)` consulta `profiles` via `.maybeSingle()`. Se não encontrar registro ou ocorrer erro, constrói um `fallbackProfile` com `is_active: false` para impedir acesso indevido.
- **`authService.signIn(email, password)` (`authService.ts:45`)** 🟢
  - Chama `supabase.auth.signInWithPassword({ email, password })`. Antes, `AuthContext.signIn` limpa `app_simulation_mode` do `sessionStorage`.
- **`authService.signUp(...)` (`authService.ts:54`)** 🟢
  - Normaliza `inviteCode` (`trim().toUpperCase()`).
  - Força `role: 'professor'` no metadata do `supabase.auth.signUp()` e faz `upsert` na tabela `profiles` com `is_active: false` (todo novo professor aguarda aprovação da Pedagoga).
- **`authService.updateTeacherProfile(teacherId, updates)` (`authService.ts:109`)** 🟢
  - Salva override local em `localStorage` (`teacher_profile_overrides_v1`).
  - Se `teacherId` começar com `'sim-'`, retorna imediatamente (modo simulação).
  - Executa loop de até 4 tentativas contra `profiles.update(remaining)`: se o Postgres/PostgREST acusar coluna ausente no schema, remove apenas a coluna ausente e tenta novamente.
- **`authService.getSchoolInviteCode()` / `updateSchoolInviteCode(newCode)` (`authService.ts:162, 190`)** 🟢
  - Tenta RPC `get_school_invite_code` / `update_school_invite_code`; em caso de indisponibilidade, faz fallback na tabela `school_security_settings` (`id = 'default'`); se ainda não existir, usa código padrão `'MATIAS2026'`.
  - Validação mínima de `updateSchoolInviteCode`: `code.length >= 4`.
- **`AuthModal` (`AuthModal.tsx:33`)** 🟢
  - Alterna entre Login (`Acessar Conta`) e Cadastro (`Novo Cadastro`).
  - No cadastro, valida obrigatoriedade de nome, e-mail, senha (`>= 8` caracteres), confirmação igual, disciplina e código de convite; exibe barra de força da senha (`getPasswordStrength`, 0 a 4 critérios).
  - Possui fluxo de `Esqueci minha senha` via `supabase.auth.resetPasswordForEmail()`.
  - Disponibiliza botões de acesso rápido para simulação (`Área da Pedagoga` e `Área do Professor`).
- **`PendingApprovalScreen` (`PendingApprovalScreen.tsx:16`)** 🟢
  - Exibida quando o usuário autenticado tem `is_active === false`. Permite consultar liberação (`refreshProfile`) ou sair (`signOut`).

### 1.2 Regras de negócio e segurança

1. Todo auto-cadastro é forçado para `role = 'professor'` e `is_active = false` (`authService.ts:75, 99`) 🟢.
2. Fallback seguro de perfil: usuário sem linha em `profiles` recebe `is_active: false` (`AuthContext.tsx:62-75`, `authService.ts:26-40`) 🟢.
3. Código de convite escolar possui fallback hardcoded `'MATIAS2026'` caso RPC e tabela falhem (`authService.ts:187`) 🟢.
4. Modo simulação (`sim-*`) persiste apenas em `sessionStorage` e desvia chamadas reais de autenticação (`AuthContext.tsx:46-49, 91-94`) 🟢.

---

## Módulo 2: `documents` — Documentos, Upload, Revisão e Registros Especiais

**Arquivos principais:**
- [`src/services/documentService.ts`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/services/documentService.ts)
- [`src/services/storageService.ts`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/services/storageService.ts)
- [`src/components/documents/UploadModal.tsx`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/components/documents/UploadModal.tsx)
- [`src/components/documents/ReviewModal.tsx`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/components/documents/ReviewModal.tsx)
- [`src/components/documents/SpecialDocumentModal.tsx`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/components/documents/SpecialDocumentModal.tsx)
- [`src/components/documents/OccurrenceModal.tsx`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/components/documents/OccurrenceModal.tsx)
- [`src/components/documents/DocumentThumbnail.tsx`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/components/documents/DocumentThumbnail.tsx)

### 2.1 Fluxo de controle e funções principais

- **`storageService.uploadDocumentFile(userId, file)` (`storageService.ts:7`)** 🟢
  - Sanitiza o nome do arquivo (`[^a-zA-Z0-9._-]` → `_`) e monta caminho `${userId}/${Date.now()}_${cleanFileName}`.
  - Em modo simulação (`sim-*`), retorna `URL.createObjectURL(file)`.
  - Envia para o bucket `'school-documents'` no Supabase Storage e gera URL assinada válida por 1 ano (`31536000` segundos), com fallback para `getPublicUrl`.
- **`documentService.getDocuments(filters?)` (`documentService.ts:43`)** 🟢
  - Consulta `documents` com joins em `profiles` (teacher e reviewer), `document_categories` e `custom_folders`, ordenando por `submitted_at DESC`. Normaliza cada item via `normalizeDocument()`.
- **`documentService.createDocument` / `updateDocument` / `deleteDocument` (`documentService.ts:71, 199, 248`)** 🟢
  - Sempre inicia com `status: 'pendente'`. Na atualização (`updateDocument`), também reseta `status` para `'pendente'`.
  - Para IDs/usuários `sim-*`, persiste em `localStorage` (`sim_uploaded_documents_v1`).
- **`documentService.reviewDocument(documentId, reviewerId, status, feedback)` (`documentService.ts:129`)** 🟢
  - Atualiza `status` (`'aprovado'` ou `'devolvido'`), `feedback`, `reviewed_by` e `reviewed_at`. Em simulação, grava em `sim_reviewed_documents_v1`.
- **`UploadModal` (`UploadModal.tsx:35`)** 🟢
  - Valida extensão (`.pdf`, `.doc`, `.docx`, `.xls`, `.xlsx`, `.png`, `.jpg`, `.jpeg`, `.webp` ou `image/*`) e tamanho máximo (`10 MB`).
  - Salva rascunho automático em `sessionStorage` (`upload_modal_draft_v2`).
  - Se `selectedCategory.requires_evidence === true`, exige ao menos 1 arquivo de evidência em novos envios.
  - Empacota bimestre e evidências na descrição via `encodeDocumentDescription`.
- **`ReviewModal` (`ReviewModal.tsx:15`)** 🟢
  - Exibe metadados, pré-visualização inline de imagem ou PDF (`<iframe>` no desktop, card clicável no mobile) e evidências anexadas.
  - Exige parecer (`feedback`) obrigatório quando `status === 'devolvido'`.
  - Após salvar revisão, dispara `notificationService.createNotification()` para o professor.
- **`SpecialDocumentModal` (`SpecialDocumentModal.tsx:28`)** 🟢
  - Suporta modos `'emergencial'` (atividade para ausência) e `'atestado'` (atestado/declaração).
  - Permite selecionar datas individuais ou períodos (`YYYY-MM-DD..YYYY-MM-DD`), gera título padronizado e serializa metadados via `encodeSpecialDocumentDescription`.
- **`OccurrenceModal` (`OccurrenceModal.tsx:42`)** 🟢
  - Registra ocorrências disciplinares de alunos (`studentName`, `targetClasses`, `occurrenceDate`, `occurrenceTimeSlot`, motivo, ação tomada) sem upload de arquivo físico (`file_url: 'ocorrencia://registro-interno'`), com suporte a ditado por voz (`VoiceDictationButton`).
- **`DocumentThumbnail` (`DocumentThumbnail.tsx:10`)** 🟢
  - Renderiza miniatura de imagem ou badge colorido por extensão (`PDF`, `DOC`, `XLS`, `PPT`, `ARQ`).

### 2.2 Regras de negócio

1. Limite de tamanho de upload: **10 MB** por arquivo (`UploadModal.tsx:130`, `SpecialDocumentModal.tsx:103`) 🟢.
2. Devolução de documento exige parecer pedagógico não vazio (`ReviewModal.tsx:39`) 🟢.
3. Reenvio/edição de documento devolvido retorna o status para `'pendente'` (`documentService.ts:236`) 🟢.
4. Categorias com `requires_evidence = true` bloqueiam envio sem evidências anexadas (`UploadModal.tsx:163`) 🟢.
5. Metadados de bimestre, evidências, datas de ausência e ocorrências são codificados no campo `description` via `encodeDocumentDescription` / `encodeSpecialDocumentDescription` (`utils.ts`) para compatibilidade com o schema do banco 🟢.

---

## Módulo 3: `pedagoga` — Painel da Coordenação, Professores e Configurações

**Arquivos principais:**
- [`src/components/dashboard/PedagogaDashboard.tsx`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/components/dashboard/PedagogaDashboard.tsx)
- [`src/components/pedagoga/SettingsModal.tsx`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/components/pedagoga/SettingsModal.tsx)
- [`src/components/pedagoga/TeacherManagerModal.tsx`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/components/pedagoga/TeacherManagerModal.tsx)
- [`src/services/pedagogicalService.ts`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/services/pedagogicalService.ts)

### 3.1 Fluxo de controle e funções principais

- **`PedagogaDashboard` (`PedagogaDashboard.tsx:51`)** 🟢
  - Centraliza a supervisão pedagógica em 5 abas persistidas em `sessionStorage` (`pedagoga_active_tab`): `'matrix'` (matriz de entregas), `'inadimplentes'`, `'emergency'` (atividades emergenciais), `'certificates'` (atestados) e `'occurrences'` (ocorrências).
  - Filtro de bimestre (`selectedBimestre`, padrão `'1º Bimestre'`, persistido em `pedagoga_selected_bimestre`): determina o bimestre de cada documento via `getDocBimestre(doc)` (prioridade: categoria → tag `[Bimestre]` na descrição → mês de `submitted_at`).
  - Cálculo de inadimplência (`inadimplentesList`, linhas `142-153`): para cada professor, verifica quais `bimestreCategories` ainda não possuem documento regular entregue no bimestre.
  - Aprovação/Bloqueio de docentes (`handleToggleTeacherApproval`, linhas `204-219`): altera `profiles.is_active` via `authService.setTeacherActiveStatus()`.
  - Cobrança direta (`handleSendPendingNotice`, linhas `231-250`): envia notificação `deadline_warning` para o professor.
- **`SettingsModal` (`SettingsModal.tsx:15`)** 🟢
  - Gerencia o Código de Convite da Escola (`inviteCode`, mínimo 4 caracteres) com cópia rápida e atualização no banco.
  - Cria, edita prazos (`deadline_day`), altera bimestre, alterna exigência de evidência (`requires_evidence`) e exclui categorias de documentos (`document_categories`).
  - Ao criar uma categoria com data limite, cria automaticamente um evento `'pedagogico'` correspondente em `school_events`.
- **`TeacherManagerModal` (`TeacherManagerModal.tsx:41`)** 🟢
  - Permite cadastrar/editar professores, turnos (`Manhã`, `Tarde`, `Noite`), especialidades, aniversário e arquivo de horário.
  - Integra com `classroomService.fetchConfig()` para mapear turmas em que o professor é **regente** (`getTeacherRegentTurmas`), exibindo estrela na grade horária.
  - Define grade de 5 tempos por turno (`SHIFT_PERIODS`: Manhã 1–5, Tarde 11–15, Noite 21–25) e mapa de cores exclusivo por turma (`CLASS_COLORS_MAP`, Regular 6º–9º + EJA).
- **`pedagogicalService` (`pedagogicalService.ts:12`)** 🟢
  - CRUD de categorias (com fallback caso a coluna `bimestre` não exista no banco), horários (`teacher_schedules`, com fallback para `local_teacher_schedules` e `sim_teacher_schedules_v1`) e eventos escolares (mescla Supabase + `local_school_events_v1` + `SEMED_MANAUS_2026_EVENTS` deduplicando por `${event_date}::${title}`).

### 3.2 Regras de negócio

1. Inferência automática de bimestre por data de envio (`PedagogaDashboard.tsx:110-115`): meses 1–4 → `1º Bimestre`; 5–7 → `2º Bimestre`; 8–9 → `3º Bimestre`; 10–12 → `4º Bimestre` 🟢.
2. Criação de categoria gera evento automático no calendário escolar (`SettingsModal.tsx:97-106`) 🟢.
3. Numeração interna de períodos por turno (`TeacherManagerModal.tsx:242-271`): Manhã (`1..5`), Tarde (`11..15`), Noite (`21..25`) 🟢.
4. Deduplicação de eventos escolares por chave normalizada `data::título` (`pedagogicalService.ts:261-267`) 🟢.

---

## Módulo 4: `professor` — Painel do Professor, Horários e Entregas

**Arquivo principal:**
- [`src/components/dashboard/ProfessorDashboard.tsx`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/components/dashboard/ProfessorDashboard.tsx)

### 4.1 Fluxo de controle e funções principais

- **`ProfessorDashboard` (`ProfessorDashboard.tsx:82`)** 🟢
  - Organiza a jornada docente em 4 abas principais (`ViewTab`: `'todo'`, `'files'`, `'emergency'`, `'certificates'`) mais modais de ocorrências, calendário pessoal (`TeacherCalendarModal`), diário de bordo (`DiarioDeBordoModal`), matriz curricular (`CurriculumViewModal`), mapa de salas (`ClassroomMappingModal`) e horário semanal.
  - **Filtro de bimestre** (`selectedBimestre`, persistido em `sessionStorage.getItem('hyperframes_prof_bimestre')`, padrão `'1º Bimestre'`).
  - **Cálculo de progresso documental** (`ProfessorDashboard.tsx:275-294`):
    - Separa entregas regulares (`!special_kind || special_kind === 'regular'`), emergenciais, atestados e ocorrências.
    - Calcula `pendingCategories`, `deliveredCategories`, `progressPercent` e `isUpToDate`.
  - **Gamificação sonora e visual** (`ProfessorDashboard.tsx:297-365`):
    - Detecta transição `!wasUpToDateRef.current && isUpToDate` (ou `sessionStorage.getItem('hyperframes_just_uploaded') === '1'`) e exibe `showStarCelebration` por 3,8s tocando acorde ascendente (Dó5, Mi5, Sol5, Dó6) via Web Audio API.
  - **Monitor de alarmes do Diário de Bordo** (`ProfessorDashboard.tsx:218-238`):
    - Executa `diaryAlarmService.checkDueAlarms(schedules, localLogs)` a cada `20000ms` (20s) e ao receber evento `diary_alarm_config_updated`. Dispara som (`playDiaryAlarmChime`), notificação do navegador e banner `activeDiaryAlarm`.
  - **Atividades e avaliações da Matriz Curricular** (`loadScheduledActivities`, linhas `171-198`):
    - Lê `teacher_scheduled_activities` e `teacher_scheduled_assessments` do `localStorage` e escuta eventos globais `open_my_activities_modal` e `open_diario_de_bordo_modal`.
  - **Grade horária com estrela de regência**: ao abrir o modal de horário (`showScheduleModal`), busca `classroomService.fetchConfig().regents` para destacar turmas em que o professor é regente.

### 4.2 Regras de negócio

1. Celebração com som e estrela dispara somente quando o professor completa 100% das categorias do bimestre selecionado (`isUpToDate === true`) 🟢.
2. Pastas customizadas (`custom_folders`) filtram apenas documentos regulares do bimestre selecionado (`ProfessorDashboard.tsx:388-395`) 🟢.
3. Verificação de alarmes do diário roda em polling de 20 segundos no cliente (`ProfessorDashboard.tsx:232`) 🟢.

---

## Módulo 5: `calendar` — Calendário Escolar SEMED e Calendário do Professor

**Arquivos principais:**
- [`src/services/teacherCalendarService.ts`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/services/teacherCalendarService.ts)
- [`src/components/calendar/SchoolCalendarModal.tsx`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/components/calendar/SchoolCalendarModal.tsx)
- [`src/components/calendar/TeacherCalendarModal.tsx`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/components/calendar/TeacherCalendarModal.tsx)
- [`src/data/semedCalendar2026.ts`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/data/semedCalendar2026.ts)

### 5.1 Fluxo de controle e funções principais

- **`teacherCalendarService` (`teacherCalendarService.ts:54`)** 🟢
  - **Persistência híbrida (Offline-First + Nuvem):**
    - `getLocalData()` / `saveLocalData()` lê e grava 4 chaves em `localStorage`: `teacher_daily_logs`, `teacher_scheduled_activities`, `teacher_scheduled_assessments` e `teacher_custom_events`.
    - `syncFromCloud()`: busca `teacher_daily_logs` no Supabase e, em seguida, busca a mensagem mais recente com prefixo `<!--TEACHER_CALENDAR_SYNC_v1-->` na tabela `messages`, mesclando registros por chave composta `${date}_${turma}_${period}` (resolvendo conflitos pelo `updatedAt` mais recente).
    - `saveToCloud(data)`: salva localmente, faz `upsert` em `teacher_daily_logs` (`onConflict: 'date,turma'`) e publica snapshot completo em `messages` com `SYNC_TAG`.
- **`SchoolCalendarModal` (`SchoolCalendarModal.tsx:54`)** 🟢
  - Exibe calendário anual, mensal ou em lista com eventos oficiais da SEMED 2026 + eventos da escola.
  - Suporta criação de eventos com figurinhas (`SCHOOL_STICKERS`), editor rich-text (`execEditorCmd`) com sanitização básica contra `<script>`/`on*` e ditado por voz (`VoiceDictationButton`).
  - Pop-up de dia com animação FLIP (`openDayPopup`/`closeDayPopup`) protegida contra arrasto acidental (`touchDragRef.current.moved` ou scroll recente `< 320ms`).
- **`TeacherCalendarModal` (`TeacherCalendarModal.tsx:41`)** 🟢
  - Calendário interativo com filtros por tipo (`all`, `documents`, `assessments`, `activities`, `events`) e por turma.
  - **Modo Desenho (Canetinha):** canvas 2x (`canvasRef`) sobreposto à grade, salvo por mês em `localStorage` (`teacher_calendar_doodle_${year}_${month}`).
  - **Zoom / Pan:** suporta pinça com dois dedos (`isPinchingRef`), arrasto em modo mão (`isPanMode`), seleção de caixa de zoom (`isZoomSelectMode`) e ajuste de tela inteira (`isFitMonthView`). Protege contra seleção acidental de data durante gestos de zoom (`lastZoomGestureTimeRef`).

### 5.2 Regras de negócio

1. Eventos oficiais SEMED 2026 são mesclados automaticamente e marcados via `isSemedOfficialEvent()` (`SchoolCalendarModal.tsx:18`) 🟢.
2. Sincronização do calendário docente utiliza a tabela `messages` com tag `<!--TEACHER_CALENDAR_SYNC_v1-->` como canal de fallback/snapshot entre dispositivos (`teacherCalendarService.ts:47, 110, 199`) 🟢.
3. Desenhos no calendário são armazenados localmente por ano/mês em resolução 2x para manter nitidez no zoom (`TeacherCalendarModal.tsx:136-150`) 🟢.

---

## Módulo 6: `diary` — Diário de Bordo e Alarmes

**Arquivos principais:**
- [`src/components/diary/DiarioDeBordoModal.tsx`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/components/diary/DiarioDeBordoModal.tsx)
- [`src/services/diaryAlarmService.ts`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/services/diaryAlarmService.ts)

### 6.1 Fluxo de controle e funções principais

- **`diaryAlarmService` (`diaryAlarmService.ts:168`)** 🟢
  - Persiste configuração em `localStorage` (`diary_alarm_config_v1`) e histórico diário de disparos (`diary_alarms_fired_${YYYY-MM-DD}`) para evitar repetição no mesmo dia.
  - `checkDueAlarms(schedules, dailyLogs, now)`:
    - Deduplica horários do dia da semana por `period`.
    - Verifica se cada tempo já foi lançado em `dailyLogs` (`isSlotLogged`, comparando `period` + `turma` normalizada).
    - Suporta 3 gatilhos: fim de cada tempo (`atEachPeriodEnd`, janela de +5 min após `end_time`), fim do 5º tempo (`atFifthPeriodEnd`, períodos 5, 15, 25) e fim do expediente (`atEndOfDay`, `endOfDayTime`).
  - `playDiaryAlarmChime(soundType)`: sintetiza 5 toques distintos via Web Audio API (`suave`, `escola`, `alegre`, `despertador`, `zen`).
- **`DiarioDeBordoModal` (`DiarioDeBordoModal.tsx:166`)** 🟢
  - Visão de calendário mensal/semanal e histórico por turma (`activeTab`: `'calendar' | 'history'`).
  - Permite lançar por horário da grade ou aula avulsa (`DEFAULT_PERIOD_OPTIONS`, `DEFAULT_TURMAS`), com campos: conteúdo dado (`activitiesToday`), tarefa de sala (`classwork`), tarefa de casa (`homework`) e planejamento da próxima aula (`nextLessonPlan`).
  - Integra com a Matriz Curricular (`isMatrixPickerOpen`) para importar objetos de conhecimento diretamente no registro e suporta ditado por voz (`VoiceDictationButton`).

### 6.2 Regras de negócio

1. Alarmes só disparam para horários ainda não lançados no Diário de Bordo naquele dia (`diaryAlarmService.ts:218-238`) 🟢.
2. Cada chave de alarme dispara no máximo 1 vez por dia (`diary_alarms_fired_${dateStr}`) 🟢.

---

## Módulo 7: `curriculum` — Grade Curricular e Planejamento

**Arquivos principais:**
- [`src/data/parseCurriculum.ts`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/data/parseCurriculum.ts)
- [`src/data/curriculumData.ts`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/data/curriculumData.ts)
- [`src/data/curriculumByDiscipline.json`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/data/curriculumByDiscipline.json)
- [`src/components/curriculum/CurriculumViewModal.tsx`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/components/curriculum/CurriculumViewModal.tsx)

### 7.1 Fluxo de controle e funções principais

- **`parseCurriculumCsv(csvText)` (`parseCurriculum.ts:43`)** 🟢
  - Parser CSV estado-máquina (trata aspas duplas escapadas e quebras de linha dentro de células).
  - Extrai colunas SEMED (`[5]` tipoColeta, `[6]` segmento, `[7]` ano, `[8]` bimestre, `[9]` componente, `[10]` unidadeTematica, `[11]` codigo, `[12]` objeto, `[13]` habilidade).
  - Normaliza nomes de anos (`1º Ano` a `9º Ano`), bimestres (`1º` a `4º Bimestre`) e componentes curriculares, além de dividir sub-itens por bullets (`●`, `•`) ou quebras de linha via `splitObjetoItems`.
- **`CurriculumViewModal` (`CurriculumViewModal.tsx:43`)** 🟢
  - Exibe a matriz curricular com identidade visual por disciplina (`disciplineMeta`, `DISCIPLINE_ABBR`) e tipo de coleta (`TIPO_COLETA_STYLES`).
  - Permite selecionar objetos de conhecimento (`SelectedKnowledgeObject`), agendar atividades/avaliações no calendário do professor e copiar/enviar para a coordenação.

### 7.2 Regras de negócio

1. Linhas sem código alfanumérico ou sem componente curricular são descartadas no parsing (`parseCurriculum.ts:104`) 🟢.
2. Quando `restrictToUserDiscipline` está ativo, filtra a visualização para a disciplina do professor logado 🟢.

---

## Módulo 8: `classroom` — Mapeamento de Salas e Turmas

**Arquivos principais:**
- [`src/services/classroomService.ts`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/services/classroomService.ts)
- [`src/components/classroom/ClassroomMappingModal.tsx`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/components/classroom/ClassroomMappingModal.tsx)

### 8.1 Fluxo de controle e funções principais

- **`classroomService` (`classroomService.ts:39`)** 🟢
  - Persiste `ClassRegentsConfig` (`regents` + `layouts`) em `localStorage` (`school_class_regents_and_layouts`) e sincroniza na tabela `messages` com prefixo `<!--CLASSROOM_MAPPING_SYNC_v1-->`.
  - `setRegent` / `removeRegent`: atribui ou remove o professor regente de uma turma (criando layout padrão `5x6` se não existir).
  - `addStudentObservation` / `removeStudentObservation`: registra/remove observações pedagógicas por aluno (chave normalizada em minúsculas).
- **`ClassroomMappingModal` (`ClassroomMappingModal.tsx:91`)** 🟢
  - Suporta turmas do Ensino Regular (`6º Ano A..C` até `9º Ano A..C`) e `EJA 1ª..4ª Etapa A`.
  - Permite posicionar lousa (`boardPosition`), mesa do professor (`teacherDeskPosition`), porta (`doorPosition`) e orientação das carteiras (`deskFacing`), além de arrastar alunos entre carteiras (desktop e touch mobile).
  - Integra com ocorrências (`OccurrenceModal`) e observações por assento (`r-c`).

### 8.2 Regras de negócio

1. Fallback padrão garante `'9º Ano A'` com layout `5x6` e regente inicial configurado (`classroomService.ts:51-71`) 🟢.
2. Apenas a Pedagoga (ou regente) deve atribuir regência, mas o layout suporta edição colaborativa sincronizada via `SYNC_TAG` 🟢.

---

## Módulo 9: `messages` — Mensagens, Notificações e Aniversários

**Arquivos principais:**
- [`src/services/messageService.ts`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/services/messageService.ts)
- [`src/services/notificationService.ts`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/services/notificationService.ts)
- [`src/lib/browserNotifications.ts`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/lib/browserNotifications.ts)
- [`src/components/messages/MessagesModal.tsx`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/components/messages/MessagesModal.tsx)
- [`src/components/messages/UnreadMessageNotification.tsx`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/components/messages/UnreadMessageNotification.tsx)
- [`src/components/birthdays/BirthdaysModal.tsx`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/components/birthdays/BirthdaysModal.tsx)

### 9.1 Fluxo de controle e funções principais

- **`messageService` (`messageService.ts:6`)** 🟢
  - `getMessages(otherUserId?)`: busca mensagens na tabela `messages` com joins de `sender`, `recipient` e `document`, filtrando automaticamente mensagens de controle interno (`!m.content?.startsWith('<!--TEACHER_CALENDAR_SYNC')`).
  - `markAsRead(messageIds, userId?)`: persiste IDs lidos em `localStorage` (`read_message_ids_${userId}`) e atualiza `read = true` no Supabase.
- **`notificationService` (`notificationService.ts:4`)** 🟢
  - Busca últimas 30 notificações em `notifications`, cria notificações (`document_status`, `new_message`, `deadline_warning`, `system`) e marca como lida (individual ou em lote). Ignora chamadas remotas para usuários `sim-*`.
- **`browserNotifications` (`browserNotifications.ts:1`)** 🟢
  - Prioriza `ServiceWorkerRegistration.showNotification` (mais confiável em Android/PWA) e faz fallback para `new Notification()`.

### 9.2 Regras de negócio

1. Mensagens técnicas de sincronização (`<!--TEACHER_CALENDAR_SYNC...`) são ocultadas da caixa de entrada humana (`messageService.ts:51-53`) 🟢.
2. Estado de leitura de mensagens tem redundância local (`read_message_ids_${userId}`) para evitar reexibição imediata caso haja latência ou restrição de RLS (`messageService.ts:79-91`) 🟢.

---

## Módulo 10: `platform` — Supabase, Utilitários, PWA, Layout e GodMode

**Arquivos principais:**
- [`src/App.tsx`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/App.tsx)
- [`src/lib/supabaseClient.ts`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/lib/supabaseClient.ts)
- [`src/lib/utils.ts`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/lib/utils.ts)
- [`src/components/dev/GodModeOverlay.tsx`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/src/components/dev/GodModeOverlay.tsx)
- [`public/sw.js`](file:///home/antigravity/Cogito91/gestao-documentos-escolas/public/sw.js)

### 10.1 Fluxo de controle e funções principais

- **`MainApp` (`App.tsx:44`)** 🟢
  - Orquestra estado global de dados (`documents`, `categories`, `folders`, `teachers`, `notifications`, `events`, `birthdays`, `schedules`), preview mobile (`app_mobile_preview`) e restauração de modais via `sessionStorage` (`app_active_modal`) com interceptação do botão Voltar (`popstate`).
  - Alterna entre modo real (Supabase) e modo simulação (`SIMULATED_*` + overrides em `localStorage`).
- **`supabaseClient` (`supabaseClient.ts:1`)** 🟢
  - Cria cliente `@supabase/supabase-js` com fallback de URL/AnonKey e `persistSession: true`, `autoRefreshToken: true`, `detectSessionInUrl: true`.
- **`utils.ts` (`utils.ts:1`)** 🟢
  - Serialização e parsing de tags estruturadas em campos texto do banco:
    - `encodeCategoryDescription` / `normalizeCategory`: tags `[EXIGE_EVIDENCIA]` e `[BIMESTRE:...]`.
    - `encodeDocumentDescription` / `encodeSpecialDocumentDescription` / `normalizeDocument`: tags `[EVIDENCIAS:<json>]` e `[TIPO_ESPECIAL:<json>]`.
- **`GodModeOverlay` (`GodModeOverlay.tsx:27`)** 🟢
  - Ferramenta visual de anotação e gravação de tela/áudio (`modern-screenshot` / `html2canvas` + `MediaRecorder`), além de monitor de novo deploy em produção (`_deploy_chk`) com alerta sonoro (`playDeployChime`) e reload automático.
- **Service Worker (`public/sw.js:1`)** 🟢
  - Estratégia **Network-first** com fallback offline para navegação HTML (`navigate`/`document`) e **Cache-first** com revalidação em segundo plano para assets estáticos (`CACHE_NAME = 'gestao-escolar-pwa-v1'`).

### 10.2 Regras de negócio

1. Botão Voltar do navegador/Android fecha modais abertos antes de sair da aplicação (`App.tsx:102-116`) 🟢.
2. Tags estruturadas no campo `description` garantem retrocompatibilidade caso colunas opcionais ainda não existam no Postgres (`utils.ts:32-180`) 🟢.
3. Em produção, `GodModeOverlay` verifica alterações no bundle JS principal e recarrega automaticamente após tocar sinal sonoro (`GodModeOverlay.tsx:99-121`) 🟢.
