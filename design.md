# GitDrive — Design System & UI Guidelines

**Version:** 1.0  
**Reference:** `GitDrive – mockup.html` supplied by the user  
**Scope:** Web application UI, Light Mode, Dark Mode, responsive behavior

## 1. Design direction

GitDrive follows the supplied mockup: minimal, calm, functional, warm-neutral, and familiar as a modern file manager. The interface prioritizes files and folders over decoration.

Principles:
- Content first; clear hierarchy and generous whitespace.
- Warm neutral surfaces rather than pure white or pure black canvases.
- Muted green as the primary brand accent.
- Thin borders, restrained shadows, rounded corners, outline icons.
- Light and dark themes receive equal design attention.
- Avoid loud gradients, excessive glassmorphism, neon colors, and heavy shadows.

## 2. Application layout

### Desktop shell
- Two-column layout.
- Left sidebar: fixed width around `248px`.
- Main content: remaining width, max content width around `1440px`, horizontal padding `32–40px`.
- Sidebar contains brand, primary navigation, storage usage, and user profile.
- Main area contains topbar, page heading/action, optional summary cards, folders/files content, and contextual information.

### Navigation
Primary items:
1. My Drive
2. Recent
3. Starred
4. Shared with me
5. Trash

Only one item is active at a time. Active item uses a soft green background and green text/icon. Hover uses a subtle neutral surface. Icons are outline style.

### Main content structure
1. Topbar: breadcrumb, search, theme toggle, notifications.
2. Page heading and primary action.
3. Optional stat/summary cards.
4. Folder grid or list.
5. File table/list.
6. Small contextual footer/status when useful.

### Responsive behavior

| Width | Behavior |
|---|---|
| `>= 1024px` | Full sidebar and desktop content layout |
| `768–1023px` | Narrower sidebar; responsive folder grid |
| `< 768px` | Sidebar becomes drawer; compact topbar and file table |
| `< 480px` | Stat cards may stack; hide secondary table columns |

Do not remove important actions on mobile. Use a row overflow menu for secondary file actions.

## 3. Color system

Use CSS variables for all theme-aware colors. Do not hardcode colors repeatedly inside components.

### Light Mode

Warm off-white canvas, white content surfaces, charcoal text, muted green accent.

| Token | Value | Purpose |
|---|---|---|
| `--background` | `#FAF9F5` | Main canvas |
| `--surface` | `#FFFFFF` | Cards, panels, inputs |
| `--sidebar` | `#FAFAFA` | Sidebar |
| `--surface-muted` | `#F0F0F1` | Hover/secondary areas |
| `--text-primary` | `#171717` | Main text |
| `--text-secondary` | `#525252` | Navigation/secondary text |
| `--text-muted` | `#737373` | Metadata/helper text |
| `--border` | `#ECECEC` | Borders/dividers |
| `--accent` | `#137A4F` | Primary action/highlight |
| `--accent-hover` | `#0E5C3C` | Primary hover |
| `--accent-soft` | `#E6F2EB` | Active/selected background |
| `--success` | `#287A52` | Success |
| `--danger` | `#C65353` | Error/destructive |
| `--warning` | `#B98235` | Warning |

### Dark Mode

Deep charcoal-green canvas, elevated dark surfaces, soft neutral text, gentle green accent. Do not use pure black as the main background.

| Token | Value | Purpose |
|---|---|---|
| `--background` | `#151916` | Main canvas |
| `--surface` | `#1D241F` | Cards, panels, inputs |
| `--sidebar` | `#191F1B` | Sidebar |
| `--surface-muted` | `#252D27` | Hover/secondary areas |
| `--text-primary` | `#E8EDE8` | Main text |
| `--text-secondary` | `#C0C9C1` | Navigation/secondary text |
| `--text-muted` | `#929D94` | Metadata/helper text |
| `--border` | `#303A33` | Borders/dividers |
| `--accent` | `#75B18A` | Primary action/highlight |
| `--accent-hover` | `#8BC49D` | Primary hover |
| `--accent-soft` | `#263B2E` | Active/selected background |
| `--success` | `#75B18A` | Success |
| `--danger` | `#E17D7D` | Error/destructive |
| `--warning` | `#D5A45D` | Warning |

### Theme CSS starter

```css
:root,
[data-theme="light"] {
  color-scheme: light;
  --background: #FAF9F5;
  --surface: #FFFFFF;
  --sidebar: #FAFAFA;
  --surface-muted: #F0F0F1;
  --text-primary: #171717;
  --text-secondary: #525252;
  --text-muted: #737373;
  --border: #ECECEC;
  --accent: #137A4F;
  --accent-hover: #0E5C3C;
  --accent-soft: #E6F2EB;
}

[data-theme="dark"] {
  color-scheme: dark;
  --background: #151916;
  --surface: #1D241F;
  --sidebar: #191F1B;
  --surface-muted: #252D27;
  --text-primary: #E8EDE8;
  --text-secondary: #C0C9C1;
  --text-muted: #929D94;
  --border: #303A33;
  --accent: #75B18A;
  --accent-hover: #8BC49D;
  --accent-soft: #263B2E;
}

body {
  background: var(--background);
  color: var(--text-primary);
}
```

Theme behavior:
- First visit follows `prefers-color-scheme`.
- User can explicitly toggle Light/Dark.
- Persist the user's selection and restore it on future visits.
- Prevent theme flash during initial load/hydration.
- Apply the theme to every page, dialog, dropdown, tooltip, toast, input, and upload state.
- Use a short `150–200ms` color transition; do not animate layout.

## 4. Typography

Use **Figtree** as the primary font, matching the supplied mockup. Fallback: `system-ui, sans-serif`.

| Role | Size | Weight |
|---|---:|---:|
| Page title | 28–32px | 600–700 |
| Section title | 15–18px | 600–700 |
| Body | 14px | 400 |
| Navigation | 13–14px | 500–600 |
| Button | 13–14px | 500–600 |
| Metadata | 11–12px | 400 |
| Eyebrow/label | 10–11px | 500–600 |

Keep typography restrained. Avoid too many font sizes or weights. Metadata must remain legible in both themes.

## 5. Component specifications

### Brand
- Wordmark: `GitDrive`.
- Simple repository/storage-inspired symbol.
- Logo mark around `32–36px`.
- Green brand surface with a contrasting mark.
- Do not use the official GitHub logo as the product logo; GitHub is an integration/storage provider.

### Sidebar item
- Default: transparent background, secondary text, outline icon.
- Hover: muted surface and primary text.
- Active: soft accent background and accent text/icon.
- Height `36–40px`, radius `8px`, horizontal padding `10–12px`.
- Icon-label gap around `10px`.

### Buttons
- **Primary:** accent background, high-contrast label, radius `9–10px`, height around `40px`.
- **Secondary:** surface background, border, primary text.
- **Ghost:** transparent; for secondary/icon actions.
- **Danger:** danger color; destructive actions require confirmation.
- Keep one visually dominant primary action per page section.

### Search input
- Height `38–40px`; surface background; thin border.
- Search icon at left; muted placeholder.
- Visible accent focus ring in both themes.
- Search should support file and folder names.

### Cards
- Surface background, `1px` border, `10–14px` radius.
- Very subtle shadow or no shadow.
- Hover changes border/surface only; avoid large movement.

### Folder item
- Horizontal layout: folder icon, name, metadata.
- Icon container uses soft accent background.
- Name uses primary text; metadata uses muted text.
- Long names truncate with ellipsis.
- Entire item is clickable to open the folder.

### File table
Desktop columns:
1. Name
2. Owner
3. Last modified
4. File size
5. Actions

Rules:
- Header uses muted surface and small uppercase labels.
- Thin row dividers; hover uses muted surface.
- File name is the strongest text element.
- File type badge uses subtle semantic colors and includes a readable type label.
- Row actions live in an overflow menu.
- Provide sorting and selection states when implemented.
- On narrow screens, hide secondary columns or switch to compact rows.

### File type badges

| Type | Light background / text | Dark background / text |
|---|---|---|
| PDF | `#F8E8E4` / `#B45F51` | `#482C2A` / `#F0A49A` |
| Image/Figma | `#E7EDF7` / `#587EAE` | `#29384B` / `#9BB9E2` |
| Document | `#E7EDF7` / `#587EAE` | `#29384B` / `#9BB9E2` |
| Archive | `#F3EADC` / `#A47B43` | `#443827` / `#D5B47A` |

### Storage indicator
- Place near the bottom of the desktop sidebar.
- Show used and total capacity clearly.
- Track uses border color; progress uses accent.
- Never claim unlimited storage.
- Show storage provider/repository context where useful.

### Dialogs, dropdowns, toasts
- Dialog surface uses `--surface`, border `--border`, radius `12–16px`.
- Overlay must be clear in both themes.
- Dropdown follows active theme.
- Toast is supplemental; important errors must also be visible in context.
- All states require sufficient contrast.

## 6. Page requirements

### My Drive
- Breadcrumb and page title.
- Primary action such as Upload files or New folder.
- Search, theme toggle, and notifications in topbar.
- Folder grid/list and file table.
- Empty, loading, and error states with retry.

### Recent
- Recently opened or modified files.
- Newest activity first.
- Show modified date and parent folder.

### Starred
- Show starred files/folders.
- Empty state explains how to star an item.

### Shared with me
- Show items shared with the current user.
- Display owner and permission level.
- Never expose another user's private items.

### Trash
- Show deleted items.
- Provide Restore and Delete permanently.
- Permanent deletion requires confirmation.

### Upload
- Support upload button and drag-and-drop.
- Show file name, size, progress, status, and per-file errors.
- Product target is 50 MB per file, but enforce only what the actual backend/provider supports.
- Do not show success until content and metadata are confirmed persisted.

### Authentication
- Login/register share the same visual identity.
- Keep forms simple and focused.
- Support email/password and GitHub OAuth.
- Clearly distinguish GitHub sign-in from connecting GitHub as the storage provider.

## 7. Interaction & accessibility

- Icon-only controls need accessible names and/or tooltips.
- Keyboard navigation and visible focus states are required.
- Use semantic HTML and associated form labels.
- Never use color as the only status indicator.
- Important click targets should be around `40px` minimum.
- Respect `prefers-reduced-motion`.
- Dialogs manage focus and support Escape where appropriate.
- Provide clear loading, success, and error feedback.

Every interactive component should define:
- Default
- Hover
- Focus
- Active/selected
- Disabled
- Loading
- Empty
- Error
- Success

Each state must be checked in both Light and Dark Mode.

## 8. Icons & imagery

- Use one consistent outline icon family (Lucide recommended).
- Stroke width around `1.5–1.75px`.
- Typical size `16–20px`.
- Avoid emoji as primary control icons.
- Use thumbnails for supported file previews only.
- Avoid large decorative illustrations that take space away from file management.

## 9. Design tokens & CSS conventions

```css
:root {
  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;

  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;

  --sidebar-width: 248px;
  --content-max-width: 1440px;

  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.04);
  --shadow-md: 0 8px 24px rgba(0, 0, 0, 0.06);
}

[data-theme="dark"] {
  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.12);
  --shadow-md: 0 8px 24px rgba(0, 0, 0, 0.20);
}
```

Implementation rules:
- Components consume design tokens, not scattered literal colors.
- Avoid inline color values in JSX.
- Centralize theme management in a provider or shared utility.
- Persist theme using a cookie/local storage approach appropriate for SSR.
- Prevent hydration mismatch and incorrect-theme flash.

## 10. Recommended UI stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui as a component foundation where appropriate
- Lucide icons
- CSS variables for theme tokens

Suggested structure:

```text
src/
  app/
    (app)/
      drive/
      recent/
      starred/
      shared/
      trash/
    (auth)/
      login/
      register/
  components/
    layout/
      app-sidebar.tsx
      app-topbar.tsx
      app-shell.tsx
    files/
      file-table.tsx
      file-row.tsx
      folder-card.tsx
      upload-dialog.tsx
    ui/
  styles/
    globals.css
    themes.css
  lib/
    theme.ts
```

Build reusable components for navigation, file rows, folder cards, dialogs, buttons, and theme toggle. Do not implement the whole application as one giant component.

## 11. Acceptance checklist

- [ ] Visual structure follows the supplied GitDrive mockup.
- [ ] Light Mode uses warm off-white canvas and muted green accent.
- [ ] Dark Mode uses charcoal-green surfaces and soft green accent.
- [ ] All pages and components support both themes.
- [ ] Theme preference persists across visits.
- [ ] Text/icons maintain readable contrast in both themes.
- [ ] Sidebar, topbar, folder grid, and file table remain consistent.
- [ ] Layout works on desktop, tablet, and mobile.
- [ ] Hover, focus, active, disabled, loading, empty, and error states are designed.
- [ ] No loud gradients, heavy shadows, or unnecessary decoration.
- [ ] UI does not promise storage limits/features that backend does not support.

## 12. Instruction for AI coding agent

Treat this document and the supplied `GitDrive – mockup.html` as the primary design references.

1. Preserve the mockup's visual identity: left sidebar, simple topbar, warm-neutral canvas, muted green accent, and clean file-management layout.
2. Implement Light and Dark Mode as complete themes using CSS variables.
3. Do not turn the product into a generic gradient-heavy dashboard or use excessive glassmorphism/neon colors.
4. Use Figtree and consistent outline icons.
5. Keep components reusable and responsive.
6. Do not represent demo interactions as completed backend features.
7. If backend integration is not ready, use mock data and clearly mark simulated interactions.
8. Inspect the existing repository before changing files; do not overwrite blindly.
9. After implementation, report changed files, dependencies, run commands, test results, and remaining mock functionality.

**Design north star:** GitDrive should feel like a calm, trustworthy workspace for files — simple in Light Mode, comfortable in Dark Mode, and consistent in both.
