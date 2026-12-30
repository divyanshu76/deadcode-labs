# Clay studio

Renders the site's static 3D assets (`public/clay/*`) from the same procedural
clay code the live hero uses, so colour, material and light always match.
No extra dependencies, and nothing here ships to visitors.

```bash
node scripts/clay-studio/server.mjs
```

Open http://localhost:4600/?save=all and wait for "done". Use `?only=ai,cloud`
to preview a few without saving, or `?save=ai` to re-render one. The names
`part-island`, `part-body`, `part-keyboard` and `part-mouse` render the pieces
the preloader assembles.

- `icons.js`: the icon models. Add one to `ICONS`, then use its name with `<ClayIcon name="…" />`.
- `studio.js`: camera, light and the accumulated soft-shadow renderer.
- `projects.js`: the first set of portfolio images. The site now uses the supplied
  mock-ups in `public/projects/*-showcase.webp` instead. This set shows the
  real sites: replace the two captures in `screens/` (desktop 1360×850, phone
  390×844), then open `?save=luxe` (or another project's name).
