# Diagrama C4 — Componentes (Nível 3)

```mermaid
flowchart LR
    App["App.tsx (MainApp)"] --> AuthCtx["AuthContext + AuthModal"]
    App --> PedDash["PedagogaDashboard"]
    App --> ProfDash["ProfessorDashboard"]
    App --> GodMode["GodModeOverlay"]

    PedDash --> Settings["SettingsModal"]
    PedDash --> TeacherMgr["TeacherManagerModal"]
    PedDash --> Review["ReviewModal"]
    PedDash --> SchoolCal["SchoolCalendarModal"]

    ProfDash --> Upload["UploadModal / SpecialDocumentModal"]
    ProfDash --> Occ["OccurrenceModal"]
    ProfDash --> Diary["DiarioDeBordoModal"]
    ProfDash --> ProfCal["TeacherCalendarModal"]
    ProfDash --> Curr["CurriculumViewModal"]
    ProfDash --> ClassMap["ClassroomMappingModal"]

    AuthCtx --> AuthSvc["authService"]
    Upload & Review & Occ --> DocSvc["documentService + storageService"]
    Settings & TeacherMgr & SchoolCal --> PedSvc["pedagogicalService"]
    Diary & ProfCal --> CalSvc["teacherCalendarService + diaryAlarmService"]
    ClassMap --> ClassSvc["classroomService"]
```
