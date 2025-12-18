# Design Guidelines: Jira/Asana Work Reports SaaS

## Design Approach

**Selected Approach:** Design System - Modern SaaS Dashboard Pattern

**References:** Linear, Vercel Dashboard, ghub.dev
- Clean, data-focused interfaces with generous whitespace
- Emphasis on readability and information hierarchy
- Sophisticated use of borders and subtle elevation over heavy shadows
- Professional, minimal aesthetic that emphasizes content

**Key Principles:**
1. Data clarity over decoration
2. Consistent information density
3. Scannable layouts with clear visual hierarchy
4. Purposeful use of space to group related information

---

## Typography

**Font Stack:** 
- Primary: Inter (Google Fonts) - for UI, metrics, labels
- Monospace: JetBrains Mono - for dates, time stamps, numerical data

**Hierarchy:**
- **Page Titles:** text-3xl font-semibold (36px)
- **Section Headers:** text-xl font-semibold (20px)
- **Card Titles:** text-lg font-medium (18px)
- **Body Text:** text-sm font-normal (14px)
- **Metrics/Large Numbers:** text-4xl font-bold (36px)
- **Labels/Captions:** text-xs font-medium uppercase tracking-wide (12px)
- **Timestamps:** text-xs font-mono (12px)

---

## Layout System

**Spacing Primitives:** Use Tailwind units of **2, 4, 6, 8, 12, 16** for consistency
- Component padding: p-4, p-6, p-8
- Section margins: mb-8, mb-12
- Grid gaps: gap-4, gap-6
- Tight spacing: space-y-2
- Standard spacing: space-y-4

**Grid Structure:**
- Dashboard uses 12-column grid system
- Metrics cards: 3-4 columns on desktop (grid-cols-1 md:grid-cols-2 lg:grid-cols-4)
- Main content area: 2-column layout (sidebar + content)
- Charts section: Full width or 2-column for comparisons

**Container Strategy:**
- Max width: max-w-7xl mx-auto
- Sidebar: Fixed width 240px (w-60)
- Main content: flex-1 with appropriate padding

---

## Component Library

### Navigation
**Top Bar:**
- Height: h-16
- Elements: Logo (left), period selector (center), user menu + settings (right)
- Sticky positioning
- Subtle bottom border

**Sidebar:**
- Workspace switcher at top
- Navigation items with icons (Heroicons)
- Active state with subtle background and left border accent
- Collapsed state on mobile

### Dashboard Metrics Cards
**Structure:**
- Rounded borders (rounded-lg)
- Border: border
- Padding: p-6
- Hover state: subtle border intensity change

**Content Layout:**
- Label at top (text-xs uppercase)
- Large metric number (text-4xl font-bold)
- Change indicator with trend arrow (↑/↓)
- Sparkline chart (optional, 48px height)

### Data Visualization
**Chart Cards:**
- White background with border
- Padding: p-6
- Header with title and period selector
- Chart area with proper spacing (mt-6)
- Recharts components: Line, Bar, Area, Pie charts
- Consistent chart heights: 300px for standard, 400px for featured

**Timeline Component:**
- Vertical timeline with left-aligned timestamps
- Event cards connected by vertical line
- Icons for different event types
- Grouped by date with date headers

### Report Generation Panel
**Layout:**
- Right sidebar or modal overlay
- Date range picker at top
- Platform toggles (Jira/Asana/Both)
- Filter options (projects, users, status)
- Export format selector
- Generate button (prominent, full-width)

### Tables
**Structure:**
- Minimal borders (border-b on rows)
- Zebra striping (subtle)
- Sortable headers with icons
- Row hover state
- Sticky header on scroll
- Pagination at bottom

### Status Indicators
- Pill-shaped badges (rounded-full px-3 py-1)
- Small text (text-xs font-medium)
- Semantic indicators for task status
- Project tags with subtle backgrounds

---

## Page Layouts

### Main Dashboard
**Structure:**
```
[Top Bar - h-16]
[Sidebar | Metrics Grid (4 cols) | 
         | Featured Chart (full width) |
         | Secondary Charts (2 cols) |
         | Recent Activity Timeline]
```

### Reports View
**Structure:**
```
[Top Bar]
[Sidebar | Period Selector Header |
         | Summary Stats (3 cols) |
         | Distribution Charts |
         | Detailed Tables with filters]
```

### Activity Timeline
**Structure:**
```
[Top Bar]
[Sidebar | Filter Bar |
         | Date-grouped activity list |
         | Infinite scroll or pagination]
```

---

## Icons

**Library:** Heroicons (CDN)

**Usage:**
- Navigation: Outline style, 20px
- Metrics cards: Outline style, 24px  
- Timeline events: Solid style, 16px
- Buttons: 16px, positioned left of text
- Status indicators: 12px

---

## Images

**No Hero Image** - This is a dashboard application focused on data

**Profile/Avatar Images:**
- User avatars in top bar (rounded-full, 32px)
- Team member avatars in activity feed (24px)
- Placeholder: Initials on subtle background

**Empty States:**
- Simple illustrations for "No data" states
- Centered, max 240px width
- Accompanied by helpful text and CTA

---

## Interaction Patterns

**Loading States:**
- Skeleton screens for data-heavy components
- Shimmer effect on loading cards
- Spinner for quick actions

**Hover States:**
- Cards: Subtle border intensity increase
- Buttons: Maintained by component defaults
- Table rows: Subtle background change
- Interactive elements: Cursor pointer

**Transitions:**
- Chart animations on load: 500ms ease
- Panel slide-ins: 300ms ease-out
- Minimal, purposeful animations only

---

## Responsive Behavior

**Breakpoints:**
- Mobile: Single column, collapsed sidebar (hamburger menu)
- Tablet (md): 2-column metrics, expanded charts
- Desktop (lg): 4-column metrics, sidebar visible, full layout

**Mobile Adaptations:**
- Metrics stack vertically
- Charts maintain readability (scrollable if needed)
- Sidebar becomes overlay
- Period selector moves to dedicated button
- Tables horizontal scroll with sticky first column