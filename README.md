# Muhammed Anas O — Developer Portfolio

```sh
npm ci
npm run dev
```

`npm run build` produces the static site in `dist/`. `npm run preview` serves that build locally.

## Design modes

- Gallery — product-focused project showcases with light and dark appearances, plus scroll-linked previews.
- Plan — a blueprint-inspired project and technology schematic, project schedules, general notes, technology legend, revision history, contact sheet and technical case studies.
- Dev — an interactive portfolio command shell and file explorer, searchable repository index, README profile, stack configuration and repository-style case studies.

The selected presentation and Gallery colour preference are saved locally. Refreshing the homepage returns to the introduction, while individual project links can be refreshed directly. CSS scroll timelines drive the lightweight parallax effects when supported. The site also respects reduced-motion preferences.

## Deploying to Vercel

Use the Vite framework preset, `npm run build` as the build command and `dist` as the output directory. The portfolio uses URL fragments for project navigation and requires no server-side routing or environment variables.

## Updating content

Project descriptions, technology stacks, links, education and contact details live in [src/portfolio.js](src/portfolio.js). Add the email address and any new live project URLs there. Replace `public/muhammed-anas-resume.pdf` with the official résumé when available.

Projects draw from [mhdanaso's public GitHub repositories](https://github.com/mhdanaso). The Fieldwork screenshot is from its public repository, with a cropped preview for the gallery. Project visuals use real interface screenshots or diagrams derived from the documented architecture. The About portrait uses the photograph supplied by Anas.

## Design references

- [Nihal T](https://www.nihalt.in/) — schematic project presentation.
- [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/dark-mode) — light and dark appearance.
- [VS Code user interface](https://code.visualstudio.com/docs/editing/getting-started/userinterface) — explorer and document workspace patterns.
