# AGENTS.md — Chess Super

## Architecture Boundaries
- `src/engine/` MUST remain 100% pure TypeScript with ZERO DOM, React, PixiJS, or browser API imports.
- `src/workers/` runs AI search off the main thread using only `src/engine/`.
- `src/renderer/` owns the Pure 2.5D PixiJS v8 board, procedural sprite sheets, tile telegraphs, and VFX.
- `src/store/` owns Zustand game state and IndexedDB persistence (`src/storage/`).
- `src/components/` owns React HUD, Codex, Play Hub, and modals.

## Locked Brand & Palette
- Product Name: **Chess Super**
- Mascot: **Rookie** (Obsidian Rook Golem with molten-gold visor crack and floating crown shard)
- Colors: `#12151C` (canvas), `#232A38` (dark tile), `#D8DEE9` (light tile), `#FFB703` (Ult gold), `#FF3B5C` (danger crimson), `#00E5FF` (Active cyan)

## Verification Gate (Mandatory Before Completion)
1. `npx tsc --noEmit`
2. `npm run lint`
3. `npx vitest run`
4. `npm run build`
