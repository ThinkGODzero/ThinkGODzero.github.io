# Pioneer homepage design system

Duhyeon Kim’s homepage introduces an RF research program through the path from a material stack to a radiated field. The first screen pairs a two-line thesis with an annotated feedpoint drawing. Research topics, foundational study notes, and draft essays follow in that order.

Open [the interactive homepage](design-preview/index.html) directly in a browser. CSS, scripts, canvas geometry, and SVG diagrams are embedded. Google Fonts and jsDelivr supply the optional webfonts.

## Color and type

The HTML’s `:root` declaration is the token source. SVGs inherit stroke colors through CSS. Canvas reads the same computed properties. Use the following roles when extending the site.

| Role | Tokens and values | Application |
| --- | --- | --- |
| Background | `--canvas #050a0e`, `--surface #091117`, `--raised #0e1922` | Page, diagram panels, preview notice |
| Reading | `--ink #f1f5f9`, `--slate #94a3b8` | Headings, emphasized research terms, body copy |
| Metadata | `--caption #95a7b6`, `--muted #64748b` | Legible figure labels and dates, with muted slate reserved for secondary marks |
| Structure | `--line rgba(148,179,198,.14)`, `--line-strong rgba(148,179,198,.31)` | Shared section and cell edges, control outlines |
| Interaction | `--accent #2dd4bf`, `--accent-text #8ad9cb`, `--button #ace8dc`, `--on-button #102b29` | Focus rings, annotations, text selection, and skip link |
| Engineering drawings | `--diagram #81bcb7`, `--construction #495e69` | Subject lines and quieter projection geometry |
| Hero signals | `--blue #38bdf8`, `--violet #a78bfa`, `--gold #e0a958`, `--rose #c06c9a` | Neural links, material lattice, conductors, outgoing field |
| Travelling signals | `--sky #8bdcff`, `--return-violet #b39ceb`, `--ice #d2f3ff`, `--gold-crest #ffdb98` | Sky-blue forward pass, violet return edges with ice-blue peaks, warm RF packets |
| Supporting roles | Board, substrate, copper, signal, grid dots, hover, header, and transparency tokens in `:root` | Schematic depth and local interaction states |

| Element | Face | Size and rhythm |
| --- | --- | --- |
| Hero | Space Grotesk, medium | Desktop 52–75 px, line height 1.025. Mobile 48–65 px. Two deliberate lines. |
| Section titles | Space Grotesk, medium | 28–36 px, line height 1.18 |
| Topic and study titles | Space Grotesk, medium | 21 and 20 px, line height 1.3 |
| Thesis and reading copy | Inter, regular | 16 px thesis, 1.75 line height. Summaries use 13 px and 1.65. |
| Navigation and controls | Inter, medium | 12–13 px navigation, 13 px CTAs, 15 px essay titles |
| Technical annotations | JetBrains Mono | Figure captions, dates, and indices use 11 px. Canvas labels retain an 11 CSS px reading size as the geometry scales. SVG plot labels scale with their diagrams and stay at least 11 px at the supported widths. |
| Korean | Pretendard Variable | Primary Korean face with Malgun Gothic fallback. Hero line height increases to 1.13. Keep Korean word units intact while allowing long headings to break. |

Each stack includes system fallbacks. Text remains readable while remote fonts load. Korean prose uses natural particles and sentence endings. Shared technical symbols such as S₁₁, x, y, and z retain their scientific notation.

## Page geometry

- Cap the centered shell at 1200 px. Maintain uninterrupted 1 px side rails from masthead to footer. At 1920 px, outer margins absorb the additional space.
- Use a fluid page inset of 22–58 px. Align the wordmark, hero text, section titles, and archive edges to that inset.
- The 68 px desktop masthead stays visible on scroll. At 700 px and below, the brand and language switch occupy the first row and the four destinations occupy a second row.
- Give the desktop hero two tracks in a 0.95 to 1.05 ratio with a 462 px minimum height. Keep the left text measure below 445 px. On narrow screens, place the figure after the actions.
- Use three equal columns for topics and two for study subjects. Cells share a single edge. Section rules meet the shell at small registration crosses. On mobile both grids become single-column lists.
- Align essay titles with their draft date, topic, and language availability. At small widths, place date and language above the title and the topic tag below it.
- All flexible grid tracks have a zero minimum. Use clipped horizontal overflow at the document boundary, balanced heading wraps, and scroll clearance for the sticky masthead.

## Hero drawing and motion

The source artwork supplies the four spatial relationships. The canvas reinterprets its central junction as an antenna feed on a layered package. All geometry is illustrative.

1. Project the substrate, via rows, ground edges, and patch lands through one oblique coordinate system. A separate high-DPI canvas caches the static assembly whenever the figure resizes.
2. Place sky-blue neural links to the left of the feed, expose a violet honeycomb along the lower substrate, and fan three warm-gold feed traces into patch lands on the right.
3. Run a 6.4-second neural cycle along the projected edges. The sky-blue band moves from inputs through hidden layers to the feed over the first half. The violet band with an ice-blue crest retraces the weighted edges over the second half. Each node brightens as the band crosses its layer.
4. Send a warm-gold packet from each patch to the feed every 3.6 seconds. Stagger the three branches by 0%, 28%, and 61% of the period. Distance follows the bends in each trace. The patch rim catches light at departure. At arrival, the small feed halo brightens gently and a tilted contour starts expanding into the rose-to-teal field. Fixed meridians describe its envelope.
5. Keep the package, registration field, bilingual leaders, and orientation triad fixed. The figure and canvas use `pointer-events: none`. Cursor movement has no effect on geometry or lighting.
6. Cap backing resolution at 2× and animation at 30 fps. Suspend the clock offscreen and in hidden tabs. Reduced motion draws a fixed 1.2-second sample with visible signal paths and wavefronts, and schedules no animation frames. Resizing and language changes redraw the same sample. A static SVG supplies the fallback when Canvas or JavaScript is unavailable.

## Glass controls

The two hero actions, language switch, and preview notice take their curved rim and top-edge reflection from the Distortion Waves Library reference. Section rails and diagram cells retain their square hairline edges.

| Control | Surface and state |
| --- | --- |
| Primary CTA | Apply `--teal-glass` beneath the directional `--teal-sheen`, with a 1 px `--teal-rim` and pale `--teal-ink` lettering. Hover lifts the fill to `--teal-hover` and catches the rim in `--accent-text`. |
| Secondary CTA and dismiss button | Use `--glass-smoke`, `--glass-sheen`, and a 1 px `--glass-rim`. Hover brightens the fill and rim through `--glass-hover` and `--glass-rim-lit`. |
| Language switch | Nest two pill buttons in a smoked capsule. The selected language uses `--glass-active`, a fine rim, and the shared inset reflection. |
| Preview notice | Use the smoked surface and `--notice-radius` (16 px). The circular close button repeats the secondary CTA treatment. |

Use `--pill` (9999 px) for the buttons and switch housing. The shared `--glass-reflection` inset catches the top edge. The fills and sheen remain legible on their own in browsers that omit `--glass-blur` (14 px backdrop blur). `--glass-feedback` transitions only fill and border color over 160 ms. The 2 px teal focus outline appears immediately.

## Diagram language

Use a common oblique projection for packaging, a side view for propagation, and orthographic linework for plots. Teal subject strokes sit over dim construction lines. Dashed lines indicate hidden connections, feedback, or reference axes. Set every drawing in a scalable viewBox and pair it with a text title and summary.

| Subject | Distinguishing geometry |
| --- | --- |
| Antenna-in-Package | Stacked substrates, plated vias, a top patch, and radiating arcs |
| Radar System | Array elements, a directed main lobe, smaller side lobes, a reflector, and a dashed return path |
| AI Co-design | Connected surrogate-network layers, an EM response curve, and a returning optimization path |
| Electromagnetism | Coupled field components along a propagation axis |
| Antenna Theory | A two-lobed dipole pattern and polar reference rings |
| Microwave Theory | A circular Smith chart with resistance circles, clipped reactance arcs, and a matching trajectory |
| Quantum Optics | Two cavity mirrors enclosing a standing-wave mode |

These diagrams are conceptual. Research figures in future articles should carry units, definitions, and source data appropriate to the measurement or simulation.

## Bilingual interaction and content

The English document is readable at first paint. The two language buttons update the document language, browser title, page copy, diagram leaders, control labels, open preview notice, and footer in place. Each language button exposes its selected state through `aria-pressed`. Store the choice locally when browser storage is available. The switch retains the reader’s position and keyboard focus.

The hero actions jump to the research and insight sections. The masthead research and blog links also reach those sections and display a localized prototype note. The publications, CV, research index, and sample essay links display the selected destination in the same dismissible note. Escape and the close button dismiss it. The footer links open the supplied public profiles.

The three insight entries are layout samples created on 4 December 2026. Their dates denote the draft date. Each row explicitly identifies its draft status and EN/KR availability in the preview. Reserve academic records, publication metadata, and downloadable CV content for author-supplied material. The portrait belongs on the CV route.

## Astro implementation map

| Preview responsibility | Production home |
| --- | --- |
| Shell, masthead, footer, section geometry | Shared Astro layout and static components. Expose the same CSS custom properties through Tailwind theme aliases. |
| Homepage and research subjects | Prerendered localized Astro routes. Preserve section anchors for deep links. |
| Hero rendering | A small React island with the same drawing engine, resize observer, visibility lifecycle, and reduced-motion fallback. Clean up listeners and animation frames on unmount. |
| Language selection | Pair EN and KO routes by stable content ID. Use `ko` as the language code and KR as the visible switch label. Apply `lang` and alternate-language links during server rendering. |
| Diagrams | Inline SVG components with stable, instance-scoped IDs for clipping and accessible titles when used independently. |
| Articles and study notes | MDX content collections with translation ID, locale, topic, draft state, date, and a summary. Publish only author-approved records. |
| Equations | Apply remark-math and rehype-katex during the MDX build. Load KaTeX styling on math-bearing pages. |
| Navigation | Replace preview notes with research, publications, CV, blog, and article routes as their content becomes available. |

Acceptance checks cover 390, 1280, and 1920 px viewports in both languages, keyboard focus, direct-file use, motion preference changes, localized prototype notes, and a visible thesis and both hero actions at 1280 × 800.
