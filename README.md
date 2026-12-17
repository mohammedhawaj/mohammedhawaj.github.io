# Mohammed Hawaj portfolio

Static portfolio for graphic design and architecture. The site runs on GitHub Pages without a framework or server. Open `index.html` locally to preview it.

## Content editing

Edit `projects.json` for project titles, descriptions, concepts, metadata, covers and galleries. `visible` controls inclusion and `order` controls display order. Use paths such as `/images/projects/example.webp` in the CMS. Edit `endorsements.json` for the existing endorsements.

Pages CMS edits `projects.json` and uploads images to `images/projects`. Save in Pages CMS on the branch served by GitHub Pages. The website reads the deployed JSON on each visit. New projects appear in the alternating project layout and open their own `case.html?project=…` page with cover, description, gallery and navigation. Use Project filters to assign a project to Graphic Design, Architecture or Integrated Design. If omitted, the category supplies the default filter. An optional URL name keeps the case link stable if you rename a project. Use a unique URL name for each project.

For changes to `page-template.html` or `case-template.html`, or to refresh the static and offline copy of project content, run `node build.cjs` and commit the updated `index.html` and `case.html`. Node is optional for normal CMS editing. The static copy remains available if the content request fails.

## Design and implementation

The opening composition uses large interactive typography, orbital circles and a moving discipline strip. The navigation drawer contains a motion control. Reduced motion preferences are respected. Project filters and case pages share a small renderer. Gallery images load lazily. Images were resized and compressed for web delivery.

The original project descriptions, profile, endorsements and contact links are retained. The existing project data includes one architecture category and two brand identity projects. Additional architecture work can be added through the same content file.

## Hosting

Serve the repository root with GitHub Pages. Generated asset links are relative, so the page also works under a repository subpath. Review the preview before merging or publishing.
