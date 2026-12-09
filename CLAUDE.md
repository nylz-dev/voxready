# Behavioral guidelines (Karpathy-inspired)
Source: https://github.com/forrestchang/andrej-karpathy-skills (CLAUDE.md, MIT). Merge with project-specific instructions.

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

## 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

## 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

---

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.

---

# Projet : VoxReady

Landing page + liste d'attente pour VoxReady, un recruteur vocal IA (pré-qualification téléphonique, scoring STAR). Site en français, domaine voxready.fr, déployé sur Vercel.

## Stack
- Next 16, React 19, App Router, Tailwind 4 (`app/globals.css`). Alias `@/*` → racine.
- `app/page.tsx` est un composant client stylé en `style={{}}` inline (accent violet `#7c3aed`), pas en classes Tailwind : suivre ce style.

## Fichiers
- `app/api/waitlist/route.ts` : POST email → upsert table Supabase `waitlist` avec la clé service, sans auth ni rate limit.
- `app/layout.tsx` (metadata), `app/robots.ts` (bloque `/api/`), `app/sitemap.ts` (accueil seul).
- `public/llms.txt` et `public/138395c0b55464675067e968b66642f7.txt` (clé IndexNow) : ne pas supprimer ni renommer.

## Variables d'environnement (noms seulement, jamais commiter de valeurs)
`NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_KEY`.

## Vérifier
Pas de tests ni de lint. Vérification = `npm run build` sans erreur.
