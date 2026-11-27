# Design — temirslearn

Locked design system for the app. Every screen change reads this first; extend this file instead of overriding locally.

## Genre
modern-minimal, dark. A personal workbench for daily study, not a marketing site.

## Page families
- **App pages** (Сегодня, Учиться, Практика, задачи, повторение, настройки): workbench — content-first, no hero, no enrichment, summary before detail.
- **Content pages** (уроки): long document — 720 px measure, typography and widgets carry the page.

## Navigation
Five sections: **Сегодня · Учиться · Задачи · Практика · Заметки**. Settings live behind the avatar. Phone: bottom tab bar with the same five. Deep pages (track, lesson, problem) keep their own URLs and a back control.

## Theme (neutral LeetCode-gray, monochrome CTAs)
Tokens live in `src/styles.css` `@theme` (Tailwind v4 names). Neutrals are zero-chroma grey, like LeetCode.
- `--color-bg` oklch(21.5% 0 0) — page
- `--color-surface` oklch(25.5% 0 0) — set-apart blocks, zebra rows
- `--color-raised` oklch(29.5% 0 0) — hover, inputs, chips
- `--color-line` / `--color-line-strong` — hairlines
- `--color-ink` / `--color-dim` / `--color-mute` — text tiers
- `--color-accent` oklch(84% 0.09 82) — wheat. Progress, "you are here", focus. ≤ 5 % of a viewport.
- Difficulty: `--color-easy` teal, `--color-medium` yellow, `--color-hard` red — as text, LeetCode-style.
- Semantic (not accent): ok green, bad red, amber "пора повторить".
- Track colours (blue, violet, teal, rose, amber) encode subject areas only.

## Typography
- Display + body: **Onest** (Cyrillic-first grotesk), 400 / 500 / 600; headings tracking −0.02em, roman only.
- Mono: **JetBrains Mono** for code, numbers in tables and counters.
- No uppercase mono eyebrows on pages. Labels are sentence case, `text-mute`, 13 px. Uppercase small labels only inside interactive widgets, where they name data.

## CTA voice
- Primary: ink-filled (`bg-ink text-bg`), radius 12 px, one per view.
- Secondary: raised surface + hairline border.
- Copy: verb + object ("Начать урок", "Повторить 3 темы"). No exclamation marks.

## Cards
Border + surface only where an element is a separate object (a task in the plan, a lesson node). Lists of rows use dividers, not a card per row. No icon tiles, no gradient blobs, no glow.

## Motion
Every touchable element transitions colour/transform in 180 ms (`--ease-out`), presses scale to 0.97, pages fade in, accordions open via `.expand` (grid 0fr→1fr). Transform/opacity only, `prefers-reduced-motion` and the in-app "Меньше анимаций" setting collapse motion. Skeletons instead of spinners.

## Honest content
Numbers on screens come from the user's own data. Empty states say what will appear and how to get the first one.
