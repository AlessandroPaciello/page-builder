---
name: "Page Builder Design System"
description: "Design system enterprise/e-commerce generato da Penpot. Light mode only. Editor denso e professionale per Admin/Editor."
colors:
  primary: "#006C49"
  surface: "#F3F3F4"
  surface-raised: "#FFFFFF"
  border: "#7A8F85"
  text-primary: "#1A1C1C"
  text-secondary: "#3E4942"
  feedback-success: "#2e7d32"
  feedback-error: "#ba1a1a"
  feedback-warning: "#8f6c00"
  feedback-info: "#0a4fa0"
typography:
  heading:
    fontFamily: "Manrope"
    fontWeight: 600
  body:
    fontFamily: "Manrope"
    fontWeight: 400
rounded:
  sm: "4px"
  md: "8px"
  lg: "12px"
  full: "9999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "6": "24px"
  "8": "32px"
shadow:
  raised: "0 1px 3px 0 rgba(26,28,28,0.12)"
  overlay: "0 4px 12px 0 rgba(26,28,28,0.16), 0 1px 2px 0 rgba(26,28,28,0.10)"
  toast: "0 8px 24px 0 rgba(26,28,28,0.20), 0 2px 4px 0 rgba(26,28,28,0.12)"
---

## Brand & Style

Enterprise/e-commerce, **dense and professional**: the editor targets power users (Admin/Editor) on wide desktop screens during long page-composition sessions. Many options visible at once, few hidden behind menus. Light mode only. Tone of UI copy: direct, functional, never playful. **All UI labels are in Italian.**

The pages being composed (shown inside the canvas) are consumer-facing e-commerce storefronts: their editorial look is distinct from the dense authoring chrome; they share only tokens.

## Colors

- `primary` (#006C49, deep green) — the main action only (Pubblica) and selection/focus accents.
- `surface` (#F3F3F4) — app background and canvas backdrop; `surface-raised` (#FFFFFF) — panels, cards, inspector.
- `border` (#7A8F85) — panel separators and field outlines (≥3:1 contrast).
- `text-primary` / `text-secondary` — main text vs metadata.
- `feedback-*` — status. Lifecycle badge: Bozza → info, Pubblicata → success, Archiviata → muted/secondary.
- Contrast is non-negotiable: text ≥4.5:1, UI indicators/focus rings ≥3:1. **State is always text + colour, never colour alone.**
- Never invent colours outside this palette. No indigo, no purple, no gradients, no glows.

## Typography

Manrope for everything (heading 600, body 400, UI labels 500). No monospace font is available: never use a code/mono font.

## Layout & Spacing

4px-based scale (4, 8, 12, 16, 24, 32). Editor = fixed 3-column desktop layout: left panel (Blocchi / Struttura tabs), centre canvas, right panel (Proprietà). Single-line dense TopBar.

## Elevation & Depth

Three levels: `raised` (panels/cards), `overlay` (dialog/drawer), `toast` (highest, temporary). Overlays mount above the canvas.

## Shapes

Radii: sm 4px / md 8px for controls and inputs, lg 12px for cards/panels, full for badges and avatars.

## Components

- **TopBar**: breadcrumb "Pagine › [titolo pagina]" + LifecycleBadge + SaveStateIndicator + actions Anteprima / Salva / Pubblica on one row. Out-of-permission actions are shown disabled, never removed.
- **LifecycleBadge**: pill, `rounded.full`, icon + text: "Bozza", "Pubblicata", "Archiviata" (only these words).
- **SaveStateIndicator**: icon + short text, 3 states: "Salvato alle 14:32" / "Salvataggio…" / "Modifiche non salvate" (error variant in feedback-error).
- **Puck blocks in canvas**: hover = thin outline; selected = primary outline + name chip + small action bar (Trascina, Duplica, Elimina). Keyboard focus-visible is a different, thicker double ring — two distinct signals.
- **Sections** (e.g. "Hero collezione"): rigid structure, marked by a "Struttura bloccata" chip with lock icon; only content fields are editable; declared slots are highlighted drop targets with a counter ("Azioni · 2 di 3").
- **Inspector fields**: spacing and radius are **never free numeric inputs or sliders** — always segmented/select controls whose options are token names (e.g. Spaziatura: 1·2·3·4·6·8, Raggio: sm·md·lg·full). Colours are token swatches only, never a raw hex picker.

## Do's and Don'ts

- Do derive every spacing/radius option from tokens.
- Do always pair state colour with text.
- Don't show code views, JSON editors, schema export, resize handles, or developer jargon (AST, props, dispatch) in the UI.
- Don't add a separate "Save changes" button in the properties panel: drafts autosave; saving state lives in the TopBar.
