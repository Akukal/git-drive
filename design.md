# GitDrive — Design Spec

A cloud drive backed by a Git repository. This document describes the Home screen (`GitDrive_mockup_v3.html`) so it can be implemented consistently.

## 1. Principles

- **Quiet and utilitarian.** Files are the content. Chrome stays neutral; green is used only for brand, selection, and primary action.
- **User-defined filtering.** File types are not predefined categories. The user picks which extensions to filter by, and only extensions that exist in their drive are offered.
- **Honest about storage.** Storage is backed by a repository, so the UI states that deleting a file does not shrink the history.
- **Everything is keyboard reachable**, with a visible focus ring on every interactive element.

## 2. Design tokens

### Color

| Token | Hex | Use |
|---|---|---|
| `brand` | `#137A4F` | Primary button, focus ring, checked checkbox, repo status dot |
| `brand-hover` | `#0E5C3C` | Primary button hover; text on brand tint |
| `brand-tint` | `#E6F2EB` | Active nav item, selected chip, avatar, link-button hover |
| `brand-tint-hover` | `#D6EBDF` | Selected chip hover |
| `brand-border` | `#BFDCCB` | Selected chip border |
| `folder-bg` | `#F4F9F6` | Quick access folder fill (hover `#EDF5F0`) |
| `folder-border` | `#DDE9E1` | Quick access folder border |
| `text` | `#171717` | Primary text |
| `text-2` | `#525252` | Nav items, secondary controls |
| `text-3` | `#737373` | Muted: labels, metadata, counts |
| `surface` | `#FFFFFF` | Main area, popover, icon buttons |
| `surface-sidebar` | `#FAFAFA` | Sidebar |
| `surface-field` | `#F4F4F5` | Search fields, row hover, icon button active |
| `hover` | `#F0F0F1` | Sidebar item hover |
| `line` | `#ECECEC` | Dividers, sidebar border |
| `line-control` | `#E4E4E7` | Control and popover borders |
| `line-dashed` | `#C9C9CF` | "Choose extensions" dashed border |

Storage bar category colors (informational only):

| Category | Hex |
|---|---|
| Images | `#2F7FC1` |
| Documents | `#D98A2B` |
| Audio | `#8A63B8` |
| Video | `#C4503F` |
| Other | `#8C9199` |
| Free | `#E8E8EA` |

### Typography

- **Family:** Figtree (400, 500, 600), fallback `system-ui, sans-serif`.
- **Monospace** (extensions only): `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`.
- Numbers that change or align use `font-variant-numeric: tabular-nums`.

| Role | Size / line | Weight |
|---|---|---|
| Page title (`Home`) | 28 / 32 | 500 |
| Section heading (`Quick access`, `Recent`) | 14 / 20 | 600, `text-2` |
| Body, nav, rows | 14 / 20 | 400–500 |
| Secondary (legend, table header, hint, popover footer) | 13 / 18–20 | 400–500 |
| Small (counts, notes, repo status) | 12 / 16 | 400–500 |
| Brand wordmark | 17 | 600 |

Sentence case everywhere. No all-caps labels.

### Spacing, radius, motion

- Spacing scale: 4, 8, 12, 16, 20, 24, 32, 40.
- Radius: 4 (bar segments, checkbox), 6 (small buttons), 8 (nav items, chips, rows, fields), 10 (primary button, search), 12 (folders, popover), 30 (main area's outer right corners).
- Icons: 16×16 viewBox, 1.5 stroke, round caps and joins, `currentColor`. Small in-chip icons are 12px with 2 stroke.
- Motion: only responses to user action. Background color transitions of 120 ms on hover. No entrance animations.
- Popover shadow: `0 8px 24px rgba(0,0,0,.08)`.

## 3. Layout

Desktop canvas: 1280 × 760.

```
┌──────────┬──────────────────────────────────────────────┐
│ GitDrive │ [ Search in Drive ........................ ] RA │  64px bar
│ [+ New]  ├──────────────────────────────────────────────┤
│ Home     │ Home     2.3 GB of 5 GB     ⓘ history note   │
│ My Drive │          ▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░░░░░░░░░░░░░░░░  │
│ Recent   │          ● Images ● Documents … ● Free       │
│ Starred  │                                              │
│ Trash    │ Quick access                                 │
│          │ [Invoices] [Photos] [Thesis] [3D models]     │
│ File     │                                              │
│ types    │ Recent            .fbx .blend Clear   ☰ ▦    │
│ chips    │ Name         Location     Size     Opened    │
│ [+ Choose│ …rows                                        │
│  ext.]   │                                              │
│          │                                              │
│ ● repo   │                                              │
└──────────┴──────────────────────────────────────────────┘
```

- Grid: sidebar 248px fixed, main fluid. Page content max width 1200px, padding 32px.
- Alignment: left-aligned. Numeric columns (Size) right-aligned.
- Below 760px: sidebar hidden, padding 16px, table shows only Name and Location.

## 4. Components

### Sidebar
- Background `surface-sidebar`, right border `line`, padding 16px.
- **New** button: 40px high, `brand` fill, white text, radius 10, plus icon, hugs content.
- **Nav item:** 36px high, 10px horizontal padding, radius 8, icon + label. Active uses `brand-tint` fill and `brand-hover` text.
- **Repo status** is pinned to the bottom, separated by a top border: green dot, repository name, "Connected" in muted text.

### File types filter (sidebar)

The core interaction of this screen.

**Header row:** label `File types` (13px, muted). A `Clear` link-button appears on the right only when something is selected.

**Empty state:** one hint line: "Choose the extensions you want to see. Only extensions found in your drive are listed."

**Selected chip** (one per chosen extension):
- 28px high, radius 8, `brand-tint` fill, `brand-border` border, `brand-hover` text.
- Content: extension in monospace, file count in Figtree, then a 12px × icon.
- Clicking anywhere on the chip removes the filter. `aria-label`: "Remove .fbx filter".

**Choose button:**
- Full width, 36px high, dashed `line-dashed` border, radius 8, plus icon.
- Label is "Choose extensions" when nothing is selected and "Add or remove" otherwise.
- `aria-haspopup="dialog"`, `aria-expanded` reflects state.

**Popover** (opens below the button, 272px wide, 8px padding, radius 12):
1. Search field, 36px, `surface-field`. Placeholder "Search extensions". A leading dot in the query is ignored.
2. Scrollable list, max height 264px. Each option is a 36px row:
   checkbox, extension (monospace 13px), file count right-aligned in muted text.
   Sorted by file count descending, then alphabetically.
3. Footer with a top border: "n selected" / "None selected" on the left, `Done` link-button on the right.
4. No-match state: "No extension matches “query”."

**Behavior:**
- Multi-select. Toggling takes effect immediately; there is no apply step.
- Closes on `Esc`, click outside, or `Done`. Focus returns to the Choose button.
- The list contains only extensions that exist in the drive. Categories (Images, Documents, …) are not filters and are not shown here.

### Storage summary
- Text "**2.3 GB** of 5 GB" with a note on the right: info icon + "Deleting a file doesn't shrink the repository history".
- **Bar:** 12px high, 2px gaps, radius 4, segments sized proportionally, minimum 4px wide. Free space is the `#E8E8EA` segment.
- **Legend:** dot + category + size, 24px high rows. Free space is pushed to the right.
- Hovering a bar segment or legend item dims the other segments to 30% opacity. The bar and legend are informational and do not filter.
- The bar has `role="img"` with an `aria-label` listing every category and its size.

### Quick access folder
- Auto-fill grid, min 200px per column, 20px row gap and 16px column gap.
- 16px padding, radius 12, `folder-bg` fill and `folder-border` border, with a small tab on the top-left edge to read as a folder.
- Name (500) and file count (13px, muted).

### Recent files table
- Columns: Name (flexible), Location (140px), Size (88px, right-aligned), Opened (120px). 16px column gap.
- Rows 44px, radius 8, hover `surface-field`. Header row 32px, 13px muted.
- File icon by type (document, image, audio, video, generic 3D/other cube) in `text-3`.
- When an extension filter is active, a strip appears in the section header: selected extensions in monospace green plus a `Clear filter` link-button. Non-matching rows are hidden.
- Empty result: "No recent files with these extensions".
- List/grid view toggle: two 32px icon buttons, list is the active one.

## 5. States

| Element | Default | Hover | Focus | Selected / active |
|---|---|---|---|---|
| Nav item | transparent | `#F0F0F1` | 2px brand ring, 2px offset | `brand-tint` |
| Primary button | `brand` | `brand-hover` | ring | — |
| Choose button | dashed border | `#F0F0F1`, darker border | ring | same as hover while open |
| Popover option | transparent | `#F4F4F5` | ring | checkbox filled `brand` with white check |
| Chip | `brand-tint` | `brand-tint-hover` | ring | — |
| Table row | transparent | `#F4F4F5` | — | — |

## 6. Accessibility

- Contrast: all text meets WCAG AA on its background. Muted text `#737373` on white is 4.7:1.
- Focus ring: `2px solid #137A4F`, offset 2px, on every interactive element.
- Popover options use `role="checkbox"` with `aria-checked`. The popover has `role="dialog"` and a label.
- Selection never relies on color alone: selected options show a check, selected chips carry the × control.
- Respect `prefers-reduced-motion`. Only 120 ms color transitions exist, so nothing needs to be removed.

## 7. Content

- Sentence case. Plain verbs. Buttons say what they do: "Choose extensions", "Clear", "Clear filter", "Done".
- Counts are file counts, not sizes. Sizes use KB, MB, GB with one decimal for GB.
- Dates: "Today, 09:41", "Yesterday, 17:02", then "30 Nov".

## 8. Open items

- Mobile has no access to the file type filter yet. Suggested: a filter button in the Recent header that opens the same picker as a bottom sheet.
- Decide whether the selection should persist between sessions.
- Optional: let users type an extension that is not yet in the drive.
