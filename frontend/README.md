# Frontend and visual foundation

React, TypeScript and Vite client. In this directory run `npm ci` and `npm run build` to create the same-origin assets served by Django.

## Laptop experience

Start with a compact collapsible sidebar, a clear page title and one primary
action per view. Prioritize today's decisions over cumulative statistics.
Support keyboard navigation, narrower laptop windows and zoom. Add destinations
only as their workflows become available.

Use the shared data hook for server snapshots, URL hashes for pages and component state for temporary filters. Persist owner settings
through the [API](../docs/API.md). Show a conflict if another tab has updated
a record. Never invent progress while loading.

## Visual language

Use semantic tokens shared by components and themes. These starting values
are design candidates. Test actual text, background and focus combinations
for WCAG 2.2 AA contrast before release.

| Role | Dark theme candidate | Use |
| --- | --- | --- |
| Canvas | `#070B14` | Quiet navy background |
| Surface / raised | `#101827` / `#172235` | Panels and overlays with restrained depth |
| Text / muted | `#F1F5F9` / `#94A3B8` | Reading and secondary labels |
| Action / focus | `#3B82F6` / `#22D3EE` | Selected controls and visible keyboard focus |
| Accent | `#8B5CF6` | Secondary learning visualization |
| Success / warning / error | `#10B981` / `#F59E0B` / `#F87171` | Pair color with accessible text or icons |

Use a 4 px spacing scale, a readable sans-serif system stack, tabular numbers
for metrics and monospace for technical snippets. Favor consistent alignment,
subtle borders and reserved emphasis. Support light mode, density and accent
preferences through the same roles. Keep reading and quiz surfaces uncluttered.

## Interaction contract

- Define default, hover, focus, disabled, loading, empty, failure and success
  states with clear labels, recoverable actions and predictable focus.
- Keep motion short and optional. Honor reduced motion. Never rely on color,
  animation, drag gestures or hover alone to convey meaning.
- Use accessible 2D progress indicators with text equivalents. Distinguish
  zero, no required tasks, rest and insufficient evidence. Add mastery
  only when assessment evidence exists.
- Keep optional 3D scenes lazy. Use interaction-driven rendering for roadmaps and a capped mentor animation. Check the [desktop review](../docs/DESKTOP_REVIEW.md) and maintain keyboard and reduced-motion alternatives.
  Lazy-load optional effects, pause hidden rendering and preserve a fully
  usable 2D path.
