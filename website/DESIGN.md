---
version: "2.1"
name: "Life OS — Pitch Dark Notion + Light Orange Design System"
description: "Life OS design specification featuring a deep pitch-dark monochrome base (#0D0D0D dark canvas, #171717 surface cards, #1F1F1F elevated popovers, #242424 hairline borders, #F3F3F3 crisp typography), paired with vibrant Light Orange primary accent (#FF9E43) and official shadcn/ui chip badge tokens."
colors:
  primary: "#FF9E43"
  primary-hsl: "28 100% 63%"
  secondary: "#242424"
  tertiary: "#FFA756"
  neutral: "#0D0D0D"
  background: "#0D0D0D"
  surface: "#171717"
  surface-elevated: "#1F1F1F"
  text-primary: "#F3F3F3"
  text-secondary: "#9B9B9B"
  border: "#242424"
  accent: "#FF9E43"
  destructive: "#F87171"
typography:
  display-lg:
    fontFamily: "DM Sans"
    fontSize: "60px"
    fontWeight: 300
    lineHeight: "60px"
    letterSpacing: "-0.025em"
    textTransform: "uppercase"
  display-md:
    fontFamily: "DM Sans"
    fontSize: "36px"
    fontWeight: 700
    lineHeight: "44px"
    letterSpacing: "-0.02em"
  body-md:
    fontFamily: "Geist Sans"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "20px"
  label-md:
    fontFamily: "Geist Sans"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: "16px"
rounded:
  sm: "6px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  full: "9999px"
spacing:
  base: "4px"
  sm: "4px"
  md: "6px"
  lg: "8px"
  xl: "12px"
  gap: "6px"
  card-padding: "16px"
  section-padding: "24px"
shadcn-preset:
  id: "notion-pitch-dark-orange"
  template: "next"
  pointer: true
  themeMode: "dark"
components:
  button-primary:
    backgroundColor: "#FF9E43"
    textColor: "#121212"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
  button-secondary:
    backgroundColor: "#FF9E43/15"
    textColor: "#FF9E43"
    border: "1px solid rgba(255, 158, 67, 0.3)"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
  card:
    backgroundColor: "#171717"
    border: "1px solid #242424"
    rounded: "16px"
    padding: "20px"
---

# Life OS — Pitch Dark Notion + Light Orange Design System (`DESIGN.md`)

> **Design Vision:** Ultra-deep pitch-dark monochrome aesthetic anchored by a high-contrast dark canvas (`#0D0D0D`), elevated card surfaces (`#171717`), hairline borders (`#242424`), crisp white text (`#F3F3F3`), official shadcn/ui chip badges, and a warm **Light Orange primary accent (`#FF9E43`)**.

---

## 1. Overview & Composition Cues

- **Layout Structure:** Multi-column Asymmetric Bento & Responsive Grid.
- **Content Width:** Max-W-7XL (`1280px`) / Full Bleed Canvas.
- **Framing:** Deep Pitch Card Framing (`#171717` surface with `#242424` precision borders).
- **Accent Hierarchy:** Light Orange `#FF9E43` (Primary CTAs, Active States, Streaks, Focus Rings & Badges).

---

## 2. Color Palette & CSS Variables

The color system relies on a pitch-dark neutral canvas with **`#FF9E43`** as the hero primary accent and **`#0D0D0D`** as the base foundation.

### Core Hex Roles
- **Primary Accent (`#FF9E43`):** Main interactive emphasis, primary buttons, active tab triggers, focus rings, and streak badges.
- **Primary Foreground (`#121212`):** Dark crisp typography on Light Orange background.
- **Accent Tint (`rgba(255, 158, 67, 0.15)`):** Subtle orange background fill for secondary pills and active highlights.
- **Neutral Background (`#0D0D0D`):** Pitch-dark Notion background canvas.
- **Surface Elevation 1 (`#171717`):** Base cards, panels, list containers with hairline borders (`#242424`).
- **Surface Elevation 2 (`#1F1F1F`):** Floating popovers, modals, side panels, hover states.
- **Muted Text (`#9B9B9B`):** Secondary descriptions, subheadings, and metadata.

### shadcn UI HSL CSS Variables
```css
@layer base {
  :root {
    --background: 0 0% 5%;          /* #0D0D0D Pitch Dark Canvas */
    --foreground: 0 0% 95%;         /* #F3F3F3 Notion Crisp Text */
    --card: 0 0% 9%;                /* #171717 Surface Card */
    --card-foreground: 0 0% 95%;
    --popover: 0 0% 12%;            /* #1F1F1F Elevated Surface */
    --popover-foreground: 0 0% 95%;
    --primary: 28 100% 63%;         /* #FF9E43 Light Orange */
    --primary-foreground: 0 0% 7%;  /* #121212 Dark text on Light Orange */
    --secondary: 0 0% 14%;          /* #242424 */
    --secondary-foreground: 0 0% 95%;
    --muted: 0 0% 14%;
    --muted-foreground: 0 0% 61%;   /* #9B9B9B */
    --accent: 28 100% 63%;          /* #FF9E43 Light Orange */
    --accent-foreground: 0 0% 7%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 0 0% 98%;
    --border: 0 0% 14%;             /* #242424 Hairline Border */
    --input: 0 0% 14%;
    --ring: 28 100% 63%;            /* #FF9E43 Ring */
    --radius: 0.75rem;
  }
}
```

---

## 3. Typography

Typography pairs **DM Sans** for display headers with **Geist Sans** for content copy and interface labels.

- **Display Large (`display-lg`):** DM Sans, 60px, weight 300, line-height 60px, letter-spacing -0.025em, uppercase.
- **Display Medium (`display-md`):** DM Sans, 36px, weight 700, line-height 44px, letter-spacing -0.02em.
- **Body Medium (`body-md`):** Geist Sans, 14px, weight 400, line-height 20px.
- **Label Medium (`label-md`):** Geist Sans, 12px, weight 500, line-height 16px.

---

## 4. Components & shadcn UI Badges

### Badges (`Badge`)
- **Default:** `bg-[#FF9E43] text-neutral-950 hover:bg-[#FF8A22] font-semibold border-transparent shadow-sm`
- **Secondary:** `bg-neutral-800/80 text-neutral-200 border border-neutral-700/60 hover:bg-neutral-700/80`
- **Accent Tag:** `bg-[#FF9E43]/15 text-[#FF9E43] border border-[#FF9E43]/30 hover:bg-[#FF9E43]/25`
- **Outline:** `border border-neutral-700 text-neutral-200 bg-transparent hover:bg-neutral-800/50`

---

*Design Specification `DESIGN.md` updated for Life OS repository.*
