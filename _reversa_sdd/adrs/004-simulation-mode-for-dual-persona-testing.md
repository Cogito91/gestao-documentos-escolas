# ADR-004: Modo Simulação Dual-Persona (Pedagoga e Professor)

**Status:** Aceito (implementado) 🟢
**Evidências:** `AuthContext.tsx:11,46-49,81-94`, `AuthModal.tsx:436-489`, `simulatedSchoolData.ts`

## Contexto
Para validar fluxos entre Pedagoga e Professor rapidamente sem precisar alternar contas reais no Supabase a cada teste.

## Decisão
Criar o modo simulação (`SimulationMode = 'pedagoga' | 'ingles_manha'`), persistido em `sessionStorage` (`app_simulation_mode`), com dados fictícios realistas (`sim-*`) e persistência isolada em `localStorage` (`sim_uploaded_documents_v1`, `sim_reviewed_documents_v1`, `sim_teacher_schedules_v1`).

## Alternativas consideradas
1. **Criar contas de teste reais no Supabase:** Rejeitada por poluir dados reais da escola e exigir login/logout constante.

## Consequências
- **Positivas:** Testes instantâneos em 1 clique para ambas as personas.
- **Negativas:** Os botões de acesso rápido ficam visíveis na tela de login (`AuthModal.tsx:448-488`), devendo ser ocultados/desativados se o ambiente exigir bloqueio estrito em produção.
