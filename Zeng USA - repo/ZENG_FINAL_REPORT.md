# ZenG USA website: final delivery report

Date: 2026-12-11
Production URL: https://zeng-usa-blush.vercel.app
Vercel project: `zeng-usa` (account azizullahnaik212-3589), existing project reused, no duplicate created
Latest local commit: `80f0e5c` on branch `site-updates` ("Complete ZenG inner pages, responsive improvements and production QA")
GitHub: not pushed, at the client's instruction ("Ignore the github Repo just update the Vercel"). Remote: https://github.com/altynxdevs-spec/zeng-usa (the signed-in GitHub account has read-only access to it).

---

## 1. Newly created pages (21)

Content was rewritten from the verified service descriptions on https://zengenie.ai. No statistics, certifications, testimonials, client names or partnerships were invented.

| Group | Route | Page-specific visual |
| --- | --- | --- |
| Deploy | `/data-center-deployment` | Interactive hall build-out: empty floor to live row in six layers |
| Deploy | `/rack-and-stack` | Rack elevation that changes through six installation steps |
| Deploy | `/gpu-server-installation` | Install sequence using the existing rendered server images, with a console log |
| Deploy | `/logistics-material-handling` | Dock-to-rack route with a moving crate across six stops |
| Connect | `/structured-cabling` | Interactive patch panel showing the label naming plan |
| Connect | `/fiber-optic-cabling` | Animated signal flow: AI cluster, data hall, campus views |
| Connect | `/telecom-private-networks` | One site, three networks (LAN, private 5G, carrier) |
| Connect | `/testing-certification` | Example OTDR trace that draws in on scroll, with selectable events |
| Support | `/remote-hands-support` | Ticket lifecycle with status rail and before/after photos |
| Support | `/data-center-migration` | Six-phase wave plan with rollback points |
| Support | `/certified-crews` | Level I/II/III matrix by discipline, plus a crew vs. staffing comparison |
| Support | `/services` | All Services directory grouped by Deploy, Connect, Support and AI |
| AI | `/ai-solutions` | Map of good first AI projects by domain |
| AI | `/rag-chatbots` | RAG pipeline: chunking, tokens, embeddings, retrieval, answer with source |
| AI | `/ai-agents-llms` | Agent workflow with a human approval gate and example log |
| AI | `/mvp-development` | Product evolving from scope to launch |
| AI | `/ai-data-analytics` | Five-stage data pipeline feeding example dashboards |
| AI | `/cyber-security` | Interactive layers of protection |
| Company | `/how-we-work` | Seven delivery steps with two quality gates, five engagement models |
| Company | `/learning-path` | Technician level ladder and applied AI track |
| Company | `/job-roles` | Filterable role board (11 roles) and hiring steps |

Every new page has a unique title, meta description, canonical URL and Open Graph/Twitter metadata (through the existing `pageMetadata`), one `h1`, descriptive image alt text, and a closing consultation call to action.

## 2. Previously completed pages preserved

`/`, `/about`, `/infrastructure`, `/our-approach`, `/industries`, `/contact`. Their design, 3D, animation sequences, section order and branding were kept. Only the targeted fixes in section 3 were made.

## 3. Bugs resolved

- **Our Approach, "Every system. Every detail." (client screenshots):** the large orange numbers were pulled 62% down over each photo, clashing with the image and its tag. They now sit fully above the photo, resting on its edge, and the negative margin that pulled item 03 upward was removed.
- **Homepage Services grid at 1024px:** the "AI & Machine Learning Infrastructure" title overflowed its narrow card. Title sizing for the smaller cards now scales with the viewport and allows hyphenation.
- **Inner-page hero headline (found during QA):** the CSS pre-hide offset was read by GSAP as a fixed pixel offset and never cleared, leaving the headline below its mask. The tween now resets it explicitly. A CSS failsafe reveals the hero if the intro never finishes.
- **SVG illustration entrances (found during QA):** entrance animations used CSS `transform`, which overrode each SVG group's own position and stacked the cards. They now use the separate CSS `translate` property.
- **Diagrams on phones:** SVG labels shrank to about 5px. Diagrams now keep a readable minimum width and pan inside their own panel, with a "swipe to explore" hint. The page itself never scrolls sideways.
- **Navigation:** the five flat links could not reach the new pages. The navbar now has Services, AI Solutions and Company mega menus. They open upward when the bar is docked at the bottom, close on Escape or an outside click, and mark the current page. On mobile they become accordions. The visual design of the bar is unchanged.
- **Footer:** the "Infrastructure" column only linked to anchors on one page. The footer now lists all Data Center services, AI solutions and Company pages, plus the published phone, email and office address.
- **Contact details:** the phone (469) 702-1096, info@zengenie.ai and the Frisco office address (as published on zengenie.ai) are now used for call, email and footer links.
- **Contact form without an endpoint:** the form already reported honestly that it was not configured. It now also gives the email and phone so the visitor is not left at a dead end. No simulated submission was added.
- **Partner logos:** the "Worked with" section now uses the original site's wording ("platforms our teams work with on client projects") and its disclaimer that listing names does not imply endorsement or partnership.
- **Sitemap:** all 27 routes are listed (27 URLs confirmed on production).

## 4. Responsive and functional testing performed

Automated browser audits were run in the in-app browser against the real rendered pages, scrolling each page fully. They checked horizontal overflow, broken images, script errors, headings overflowing containers, content left invisible, and `h1` count.

- **All 27 routes at 1366×768 and 375×812 (localhost):** no overflow, no broken images, no script errors, exactly one `h1` per page. The only invisible-content flags were deliberate fades in existing pinned sections (homepage services, About hero, Infrastructure stages, Our Approach stepper).
- **Viewport matrix (10 representative pages × 13 sizes):** 1024×768, 1280×720, 1280×800, 1440×900, 1536×864, 1600×900, 1920×1080, 2560×1440, 768×1024, 820×1180, 360×800, 390×844 and 414×896. The two findings (the 1024px card title and phone diagram width on the testing page) were fixed and re-verified.
- **Browser zoom:** zoom changes the CSS viewport width (at 1366px, 80% is about 1707px, 125% about 1093px and 150% about 911px), which the matrix above brackets. Zoom was not driven directly.
- **Manual checks with screenshots:** heroes, steppers (every step type opened), the OTDR trace, fiber flow, mega menus (top and docked), mobile menu, the Our Approach fix, 2560px layout and 1024px split hero.
- **Status codes:** all 27 routes returned 200 and unknown routes 404, on both localhost and production.

## 5. Build and test results

- `tsc --noEmit`: pass.
- `next build` (Next.js 16.5): pass. 33 outputs generated; all 27 pages prerender as static, and `/api/inquiry` is dynamic.
- Lint: the project has no ESLint configuration, so there is no lint step. TypeScript and the production build cover static checking.
- There is no automated test suite in the project. Browser audits were used instead.
- Lighthouse was not run (no Lighthouse tooling available in this environment). Performance measures in place: server-rendered pages, one shared motion runtime per page, lazy-loaded noncritical images, WebP local assets, and cleanup of ScrollTriggers and listeners on navigation.

## 6. Deployment

- `vercel deploy --prod` to the existing `zeng-usa` project: status READY, aliased to https://zeng-usa-blush.vercel.app.
- Environment variables, domains and project settings were not changed.

## 7. Live production audit

Run against https://zeng-usa-blush.vercel.app after deployment:

- **HTTP:** all 27 routes plus `/sitemap.xml`, `/robots.txt`, `/icon.svg` and sample image/logo assets returned 200, and unknown routes returned 404. The sitemap lists 27 URLs. Titles, meta descriptions and Open Graph tags are present (spot-checked on `/rack-and-stack`).
- **Browser audit, all 27 pages at 1366×768 and 375×812 (54 checks):** 0 issues. No horizontal overflow, no broken images, no script errors, exactly one `h1` and a rendered hero on every page.
- **Links:** every internal link found across all pages (27 unique destinations) points to a live route.
- **Homepage:** intact. The loader, hero tile grid, logo orb, Vision, Worked-with, Services, Approach, Industries and Contact sections all render.
- **Deployment source:** the deploy was made from a clean working tree at commit `80f0e5c` (no uncommitted changes).

## 8. Remaining limitations

1. **GitHub not updated** (client instruction). The work is in local commit `80f0e5c` on branch `site-updates`. Pushing requires an account with write access to `altynxdevs-spec/zeng-usa`.
2. **The contact form does not deliver submissions in production:** the Vercel project has no environment variables. Set `INQUIRY_ENDPOINT` (an HTTPS form provider endpoint) in Vercel. Until then the form shows the email and phone instead.
3. **No legal pages:** the original site has no privacy policy or terms pages (both return 404 on zengenie.ai), and no link on this site points to one. A privacy policy is recommended because the site has a contact form. Its content needs to come from ZenG, so none was invented.
4. **Legacy learning links:** the original footer's "AI Fundamentals" style links all resolve to the AI Solutions content. They were consolidated into `/ai-solutions` and `/learning-path` rather than duplicated.
5. **Existing copy:** the About page describes ZenG as in "early development", while the newer pages follow zengenie.ai's positioning as a delivery partner. The existing pages were preserved as instructed, but the client may want to align that wording.
6. **Photography** is illustrative Unsplash imagery (Unsplash License), clearly captioned as not depicting ZenG facilities.
