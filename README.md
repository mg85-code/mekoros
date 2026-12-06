# מקורות (Mekoros) — dach.dev footnote linker · Stage 0

A free browser userscript that makes the source citations in dach.dev's
footnotes clickable. Links only. No Torah text is copied, stored, or
re-hosted anywhere.

## What it does

On any dach.dev viewer page (`/book/.../viewer/...`), the footnote pane is
plain text. This script turns the citations in it into links:

1. **Sefaria Linker (official, free)** — loaded from sefaria.org. It catches
   what it knows: Tanach, Gemara, Yerushalmi, Mishnah, Rashi, Pirkei Avos,
   Zohar, many Rambam forms, and more. Clicking one of its links opens a
   popup with the source text right on the page.
2. **A small built-in helper** catches common Chabad shorthand the linker
   misses, and opens those in a new tab:
   - `הל׳ תשובה פ״י ה״ב` (Rambam section shorthand) → Sefaria, exact halacha.
     ~75 sections of Mishneh Torah are mapped (all verified live).
   - `לקו״ש ח״ה ע׳ 245` → the volume's page on HebrewBooks (all 39 volumes
     mapped).
   - `טושו״ע יו״ד סרמ״ו סעיף כ` → Shulchan Aruch on Sefaria.
   - `פרשתנו יב, ז` → the current parsha (read from the sicha title) on
     Sefaria.

Tested live (Dec 2026) on two sichos: 42 custom + 52 Sefaria links on
לך לך ב, and 12 custom + 34 Sefaria links on בראשית א.

## Install

Two ways, same code:

**Bookmarklet (no install, works on phones too):** open `install.html` and
follow the two steps, or copy the code from `mekoros-bookmarklet.txt` into a
bookmark's address yourself. Tap the bookmark once on any dach.dev sicha
page. After a full page reload, tap again.

**Userscript (auto-on for a computer browser):** install a userscript
manager: **Tampermonkey** (Chrome, Firefox, Edge, Safari) or
**Violentmonkey**. Open `dach-mekoros.user.js` — the manager offers to
install it.

Nothing is named after any person; the namespace is `sicha-tools`.

## What it does NOT catch (known gaps)

- `הל׳ ת״ת לאדה״ז` (Shulchan Aruch Harav, Hilchos Talmud Torah) and most
  Alter Rebbe works — Sefaria only carries Shulchan Aruch Harav Yoreh Deah
  so far. Not linked.
- `פיה״מ` (Rambam's Mishnah commentary), `סהמ״צ` (Sefer HaMitzvos),
  `ס׳ חסידים`, and other seforim cited by abbreviation — not yet mapped.
- `שם` / "ibid" citations — deliberately not linked (Sefaria warns they
  cause false positives).
- `פרשתנו` without a verse (`בר״פ זה`, `פרשתנו` alone) — skipped.
- לקו״ש links open the volume's HebrewBooks page, not the exact page (PDF
  page numbers don't match printed ones).
- **HebrewBooks' scan of volume 5 ends at page 178** (their known issue,
  both editions) — links to later pages of vol 5 open the right book, but
  the page itself is not online there.
- The maamorim (meluket) and Sichos Kodesh viewers are not covered yet;
  only `/book/.../viewer/...` pages.

## For the next developer (human or AI)

- One file, no build step: `dach-mekoros.user.js`.
- dach.dev is a single-page app. Footnotes live in `#footnotes-pane`
  `<p>` elements; the site re-renders the pane while scrolling. The script
  marks processed paragraphs (`data-mekoros`) and watches for new ones —
  this also prevents a re-run loop with the Sefaria linker (which mutates
  the same DOM). Do not remove that guard.
- To add a Rambam section: one line in `RAMBAM_SECTIONS` (verify the
  Sefaria title at `https://www.sefaria.org/api/texts/Mishneh Torah, <Title>.1.1`).
- To add a new citation pattern: add a regex + a `linkify` call in
  `enhance()`. Patterns run before the Sefaria linker, which skips anything
  already inside an `<a>`.
- HebrewBooks volume IDs live in `LIK_SICHOS_VOLUMES`.
- Sefaria Linker options are in `runSefaria()` (popup mode, Hebrew
  interface, bilingual text). Docs: developers.sefaria.org/docs/linker-v3.

## Rules this stage keeps

- Free services only (Sefaria linker API, HebrewBooks links). Nothing to
  pay for, nothing hosted by us, no accounts needed.
- No sicha text is copied or re-hosted; the script only adds links.
- dach.dev / Kehot have not been contacted. Sharing this with them is a
  separate step that needs the owner's OK.
