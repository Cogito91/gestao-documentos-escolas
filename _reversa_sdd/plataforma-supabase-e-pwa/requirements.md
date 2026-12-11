# Plataforma Supabase, PWA e Infraestrutura (`plataforma-supabase-e-pwa`)

## Visão Geral
Fornece a camada fundacional da aplicação: orquestração principal em `App.tsx`, cliente `supabaseClient`, serialização/normalização de metadados em `utils.ts`, Service Worker offline-first (`public/sw.js`), layout (`Navbar`), ditado por voz (`VoiceDictationButton`) e ferramenta de anotação/deploy `GodModeOverlay`. 🟢

## Responsabilidades
- Orquestrar carregamento de dados reais/simulados, preview mobile e restauração de modais com suporte ao botão Voltar (`App.tsx`). 🟢
- Inicializar cliente Supabase com `persistSession` e `autoRefreshToken` (`supabaseClient.ts`). 🟢
- Serializar e normalizar metadados de categorias e documentos (`utils.ts`). 🟢
- Gerenciar cache PWA (`sw.js`), detecção de novos deploys em produção com alerta sonoro e anotações visuais (`GodModeOverlay`). 🟢

## Regras de Negócio
- Botão Voltar (`popstate`) fecha modais abertos antes de sair da página (`App.tsx:102-116`). 🟢
- Service Worker usa Network-first para navegação HTML e Cache-first para assets estáticos (`sw.js:32-61`). 🟢
- Em produção, `GodModeOverlay` verifica o `<script type="module">` publicado; se mudar, toca acorde sonoro e recarrega a página (`GodModeOverlay.tsx:99-121`). 🟢

## Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de Aceite |
|---|---|---|---|
| RF-01 | Orquestração de estado global e modais com histórico | Must | Modais restauram em reload e fecham no botão Voltar 🟢 |
| RF-02 | Normalização de tags `[EXIGE_EVIDENCIA]`, `[BIMESTRE:]`, `[EVIDENCIAS:]`, `[TIPO_ESPECIAL:]` | Must | Campos tipados reconstruídos sem perda de dados 🟢 |
| RF-03 | Cache offline-first via Service Worker | Should | App abre em fallback de cache quando offline 🟢 |
| RF-04 | Auto-reload com som ao detectar novo deploy em produção | Could | Toca acorde e recarrega quando hash do bundle muda 🟢 |

## Critérios de Aceitação

```gherkin
Dado que um modal está aberto no App.tsx
Quando o usuário pressiona o botão Voltar do navegador/celular
Então o modal é fechado sem fechar ou sair do aplicativo.
```

## Rastreabilidade de Código
- `src/App.tsx`, `src/lib/supabaseClient.ts`, `src/lib/utils.ts`, `src/components/dev/GodModeOverlay.tsx`, `src/components/layout/Navbar.tsx`, `src/components/common/*`, `public/sw.js` 🟢
