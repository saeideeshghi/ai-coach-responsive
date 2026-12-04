# Ai Coach 0.1.11

Desktop corrections requested against the supplied screenshots and local references:

- Desktop industry picker uses a compact searchable list with direct selection. Mobile retains its existing confirmation flow. Align desktop description colors, type sizes, spacing and the list surface with frames 14.1/14.1a.
- Keep one navigation icon set and consistent desktop control tokens between destinations; retain shared routes and callbacks.
- Remove the catalog back button on desktop and reduce the lesson back control to the reference scale.
- Refine summary concern spacing, package border/gradient/type scale, contents padding and price direction; preserve actual demo data.
- Apply measured feedback copy sizes and line spacing to keep the shared form proportionate.

Font sizes for profiling, package and feedback were read from the local PDFs. Geometry and colors were checked against SVGs. This is a targeted correction release, not a claim of pixel identity for every screen or physical device. Backend/AI/payment interfaces remain demonstration implementations. Source and Pages use ai-coach-responsive; the mobile-only repository is unchanged.

Verification: build/lint and targeted browser checks passed. The responsive sweep covers 63 routes at eight sizes and 24 first-view routes at seven compact sizes in Chromium and Firefox. The final feedback box-sizing correction was separately verified against the final production artifact, including real paid/revision fixtures at 1672×941 and 1910×860. Eighteen strict home-state mobile screenshot pairs matched the immutable published 0.1.9 artifact. Native captures of nine marked reference states are stored outside the repository. Long content can still scroll internally where necessary; the outer application viewport stays fixed.
