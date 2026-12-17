# Mohammed Hawaj portfolio

Static portfolio for graphic design and architecture. The site runs on GitHub Pages without a framework or server. Open `index.html` locally to preview it.

## Content editing

Edit `projects.json` for project titles, descriptions, concepts, metadata, covers and galleries. `visible` controls inclusion and `order` controls display order. Use paths such as `/images/projects/example.webp` in the CMS. Edit `endorsements.json` for the existing endorsements.

Pages CMS edits `projects.json` and uploads images to `images/projects`. Save in Pages CMS on the branch served by GitHub Pages. The website reads the deployed JSON on each visit. Use Project filters to assign a project to Graphic Design, Architecture or Integrated Design. If omitted, the category supplies the default filter.

For changes to `page-template.html` or to refresh the static search and offline copy of project content, run `node build.cjs` and commit the updated `index.html`. Node is optional for normal CMS editing. The static copy remains available if the content request fails.

## Design and implementation

The opening composition uses large typography, interactive orbital circles and a moving discipline strip. The motion control pauses the animations, and reduced motion preferences are respected. Project filters and expandable case studies use native controls and small amounts of JavaScript. Galleries load when opened. Images were resized and compressed for web delivery.

The original project descriptions, profile, endorsements and contact links are retained. The existing project data includes one architecture category and two brand identity projects. Additional architecture work can be added through the same content file.

## Hosting

Serve the repository root with GitHub Pages. Generated asset links are relative, so the page also works under a repository subpath. Review the preview before merging or publishing.
