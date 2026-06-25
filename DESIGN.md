# Design Brief

## Direction

Yogima — a premium yoga learning platform with a calming, spa-like aesthetic that feels like a high-end wellness studio.

## Tone

Organic luxury: warm, grounded, and serene with editorial sophistication. Think Aesop meets wellness tech.

## Differentiation

A warm sandstone + sage palette that feels like stepping into a boutique yoga studio, not another generic health app.

## Color Palette

| Token      | OKLCH (light)     | OKLCH (dark)      | Role                     |
| ---------- | ----------------- | ----------------- | ------------------------ |
| background | 0.97 0.012 75     | 0.14 0.015 55     | warm cream / charcoal    |
| foreground | 0.18 0.025 50     | 0.92 0.01 60      | primary text             |
| card       | 0.99 0.008 75     | 0.18 0.018 55     | elevated surfaces        |
| primary    | 0.42 0.11 35      | 0.75 0.13 60      | warm terracotta CTA      |
| accent     | 0.58 0.12 160     | 0.65 0.11 160     | muted sage highlights    |
| muted      | 0.92 0.015 75     | 0.22 0.02 55      | secondary backgrounds    |
| destructive| 0.55 0.22 25      | 0.65 0.19 22      | errors                   |
| success    | 0.6 0.16 145      | 0.6 0.16 145      | positive states          |
| border     | 0.88 0.022 75     | 0.28 0.02 55      | dividers                 |
| ring       | 0.42 0.11 35      | 0.75 0.13 60      | focus states             |

## Typography

- Display: Fraunces — elegant serif for brand name, headings, hero text
- Body: General Sans — clean geometric sans for UI labels, paragraphs, cards
- Mono: Geist Mono — code, data values, timestamps
- Scale: hero `text-5xl md:text-7xl font-bold tracking-tight`, h2 `text-3xl md:text-5xl font-bold tracking-tight`, label `text-sm font-semibold tracking-widest uppercase`, body `text-base md:text-lg`

## Elevation & Depth

Soft hierarchy: cards and popovers sit on `shadow-soft`, elevated CTAs and modals use `shadow-elevated`. No harsh drop shadows.

## Structural Zones

| Zone    | Background         | Border       | Notes                              |
| ------- | ------------------ | ------------ | ---------------------------------- |
| Header  | bg-card, border-b  | border       | sticky, glassy on scroll           |
| Hero    | bg-gradient-warm   | —            | warm cream gradient, centered text |
| Content | bg-background      | —            | alternate sections with bg-muted   |
| Footer  | bg-muted/40, border-t | border-t  | warm muted, contact info           |

## Spacing & Rhythm

Spacious and airy: section gaps `py-20 md:py-28`, content max-width `max-w-7xl`, card internal padding `p-6 md:p-8`.

## Component Patterns

- Buttons: `rounded-full` for primary CTAs, `rounded-lg` for secondary, warm terracotta bg with white text, hover lifts with `shadow-elevated`
- Cards: `rounded-xl`, `bg-card`, `shadow-soft`, `border` — subtle and warm
- Badges: `rounded-full`, `bg-accent/15 text-accent`, small uppercase labels

## Motion

- Entrance: staggered `fade-in-up` on scroll, 0.6s cubic-bezier ease
- Hover: buttons lift with shadow transition, cards scale 1.01 with `transition-smooth`
- Decorative: gentle `float` on hero imagery, `breathe` on ambient accents

## Constraints

- No neon or high-saturation colors
- No harsh black shadows
- No full-page gradients on content sections
- Maintain AA+ contrast in both modes

## Signature Detail

Warm terracotta primary buttons with fully rounded pill shape against cream backgrounds — a distinctive wellness-brand touch that avoids the generic green-everywhere yoga trope.
