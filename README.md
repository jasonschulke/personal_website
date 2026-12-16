# Jason Schulke | Personal Website

Source code for [jasonschulke.com](https://jasonschulke.com), the personal website of Jason Schulke, a Principal Solutions Architect and operations and CX leader in Austin, TX. I design the systems that connect scalable customer experiences, education, and back-end operations, and I build the apps, databases, and internal tools that make them real.

## On the site

- **[Experience](https://jasonschulke.com/experience):** support operations, customer education, and solutions architecture at Airtable, Common Room, and [Prep Work](https://prepwork.co).
- **[Projects](https://jasonschulke.com/projects):** side projects and small web tools, including [iterator...](https://jasonschulke.com/projects/iterator), [Hootenanny](https://jasonschulke.com/projects/hootenanny), [Buckets](https://jasonschulke.com/projects/buckets), and a [Zapier vs. Make pricing calculator](https://jasonschulke.com/projects/zapier-or-make).
- **[Writing](https://jasonschulke.com/projects#writing):** essays on product education and operations from my Substack, [Product Education](https://producteducation.substack.com).

## Built with

Next.js (static export), React, TypeScript, and Tailwind CSS, based on the Tailwind Plus Spotlight template. Every push to `main` builds the site and deploys it to GitHub Pages.

```bash
npm install
npm run dev                        # http://localhost:3000
node scripts/fetch-articles.mjs    # refresh the Writing list from Substack
```

## Editing projects

Each project is a Markdown file in `content/projects/`: settings at the top, the page below. Edit them in the browser at [jasonschulke.com/admin](https://jasonschulke.com/admin) ([Sveltia CMS](https://sveltiacms.app)), where every save is a commit to `main`, or edit the files directly.

- `## Heading` starts a section. A list under **Tech Stack** becomes tags; under **What I Learned** it becomes check marks.
- `![Alt text](/images/projects/x.webp "Caption")` is a captioned screenshot. Add `#medium`, `#phone` or `#natural` to the path to show it smaller or at its own size.
- A list where every item starts with `**Label:**` becomes a settings panel. A code block with a language is shown as code; without one it's a diagram box.
- `page: none` makes a card with no page. `page: custom` means the page is code in `src/app/projects/<slug>/` (only the Zapier or Make calculator).
- Link previews use `public/images/og/<slug>.jpg` (1200x630) when it exists, and `public/og-image.png` otherwise.

## Connect

[LinkedIn](https://linkedin.com/in/jasonschulke) · [GitHub](https://github.com/jasonschulke) · [Substack](https://producteducation.substack.com)
