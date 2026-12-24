# AnuragAnalytics

This is a live Astro and TypeScript publication at https://anuraganalytics.com. Read this file and any closer instructions before editing. Check the current default branch and the actual article, schema and templates. A past conversation may describe an older version.

## Write for the reader

- Write for analytics enthusiasts and early to mid-career practitioners. Start with a familiar situation, what changed and the decision someone needs to make. Use a concrete example before introducing technical vocabulary.
- Keep Anurag Das's conversational voice. Read the opening aloud. Cut canned hooks, slogans, repeated conclusions and unexplained acronyms. Let readers try the problem before revealing the solution.
- Separate hypothetical examples from reported facts. Label simulated data, cite primary sources for external claims and never invent personal experience, employer results or private data.
- Define the metric, denominator, time window, unit of analysis and comparison. Reconcile totals, distinguish percentage points from relative lift and explain what the evidence cannot prove. End with a decision and what could change it.
- Name the SQL dialect and table grain. Run new examples on small synthetic fixtures, including duplicates, empty groups and time boundaries when relevant. Check the worked output against the prose and figures. State any untested parts.

## Publish an article

1. Compare recent Markdown in `src/content/posts/` and read `src/content.config.ts`. Use a stable descriptive kebab-case filename. Keep existing filenames, slugs, dates and heading anchors stable unless explicitly migrating them. Check the built URL rather than assuming a frontmatter slug controls routing.
2. Use the site's author, timestamp with offset, descriptive title, short description, relevant existing tags and explicit featured and draft flags. Check publication in Asia/Kolkata. Never expose drafts or future posts through new lists. Use the existing post filters and path helpers.
3. Save original, clearly named assets in `src/assets/images/`. Set both `thumbnail` for listing cards and `ogImage` for social previews, using paths like `../../assets/images/example-social.jpg`. Prefer a lightweight 1200 × 627 JPEG for sharing. Without an override the theme can generate a title card. Use `![Meaningful description](@/assets/images/example.svg)` for inline diagrams. Verify labels and numbers at phone width.
4. Check the generated HTML for the canonical URL and absolute Open Graph and Twitter image URLs. Open the images. Check the home card, article, tags, RSS, sitemap and Pagefind results. After deployment verify the live URL before recommending a LinkedIn preview refresh.

## Protect live readers

- Work on a branch and open focused PRs. Keep merging, publishing externally and changing production settings separate unless the user authorizes them. Preserve unrelated edits. Avoid dependency churn and changes to Cloudflare or analytics settings for content work.
- Follow `.github/workflows/ci.yml` and the lockfile. Use Node 24 and pnpm 11. Run `pnpm install --frozen-lockfile` on a fresh checkout, then `pnpm run lint`, `pnpm run format:check` and `pnpm run build`. Format only files in scope. Report baseline failures separately. Never disable checks to make a PR green.
- Preview the built site. For layout or routing changes, compare existing paths and test narrow and wide screens, both themes, keyboard navigation and internal navigation after Astro page transitions. Check search, code blocks, tables and image zoom where affected.
- Summarize changed files, tests, limitations, preview links and any merge dependencies. Report local results separately from GitHub and Cloudflare checks. Never claim a deployment based on a local build.
