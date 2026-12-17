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
node scripts/fetch-articles.mjs    # add new Substack posts to the Writing list
```

## Editing

Everything on the site's pages lives in `content/`. Edit it in the browser at [jasonschulke.com/admin](https://jasonschulke.com/admin) ([Sveltia CMS](https://sveltiacms.app)), where every save is a commit to `main`, or edit the files directly.

| Content | Files |
|---|---|
| Home page text, photo, testimonials and sections | `content/pages/home.yml` |
| Experience and Projects page text and addresses | `content/pages/experience.yml`, `content/pages/projects.yml` |
| Project tags and badges (Soon, Pilot) | `content/lists.yml` |
| Name, tagline, description, profile photo and home page links | `content/site.yml` |
| Jobs (Experience page, and Recent Work on the home page) | `content/jobs/*.yml` |
| Certifications (Experience page, and the home page card) | `content/certifications/*.yml` |
| Projects | `content/projects/*.md` |
| Writing (Substack articles on the Projects page) | `content/articles/*.yml` |

Images for pages, jobs and certifications go in `public/images/site/`. Every entry has a **Published** date and a **Last updated** date that the editor sets on each save; the sitemap uses the last updated dates, and neither is shown on the pages. A project with **Hide from the site** turned on is left off the site.

`node scripts/fetch-articles.mjs` adds new Substack posts to `content/articles/` and leaves the ones already there alone. The 404 page, the Zapier or Make calculator, the list of colors and the list of link icons are code.

### Page addresses

The Experience and Projects pages, and each project, have an `address` that can be changed in the editor. The old address keeps working: the build makes a small page there that sends visitors to the new one, and `oldAddresses` lists any earlier ones to keep. The home page is always `/`, and the Zapier or Make calculator keeps the address of its folder.

### Projects

Each project is a Markdown file in `content/projects/`: settings at the top, the page below.

- `## Heading` starts a section. A list under **Tech Stack** becomes tags; under **What I Learned** it becomes check marks.
- `![Alt text](/images/projects/x.webp "Caption")` is a captioned screenshot. Add `#medium`, `#phone` or `#natural` to the path to show it smaller or at its own size.
- A list where every item starts with `**Label:**` becomes a settings panel. A code block with a language is shown as code; without one it's a diagram box.
- `page: none` makes a card with no page. `page: custom` means the page is code in `src/app/[section]/<slug>/` (only the Zapier or Make calculator).
- `tag` and `badge` pick from `content/lists.yml`. `accent` is one of 17 colors (see `src/lib/colors.ts`).
- Link previews use `public/images/og/<slug>.jpg` (1200x630) when it exists, and `public/og-image.png` otherwise.

## Connect

[LinkedIn](https://linkedin.com/in/jasonschulke) · [GitHub](https://github.com/jasonschulke) · [Substack](https://producteducation.substack.com)
