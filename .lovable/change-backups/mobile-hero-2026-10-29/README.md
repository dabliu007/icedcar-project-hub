# Mobile hero rollback

Original files are preserved here before the incremental changes. Restore only the relevant original file to revert an adjustment:

- `src/components/store/home-hero.tsx`: mobile title, price presentation, full-width CTA, secondary link and removal of the repeated plate notice.
- `src/styles.css`: mobile photo height changed from 320px to 336px; all other styles are unchanged.
- `src/components/store/site-header.tsx` and `src/routes/index.tsx`: opt-in home search destination. Restore these two together; other pages keep their previous search behavior.

The original photograph, pricing source, checkout, tracking and personalization logic are unchanged. Remove the corresponding home-search rule in root `AGENTS.md` when reverting that entry behavior.