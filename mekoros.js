(function () {
  'use strict';
  if (!/(^|\.)dach\.dev$/.test(location.hostname)) {
    alert('\u05de\u05e7\u05d5\u05e8\u05d5\u05ea: open a sicha on dach.dev, then tap again.');
    return;
  }

  // A second tap on the bookmarklet (or a reinstall) should do nothing.
  if (window.__mekorosLoaded) return;
  window.__mekorosLoaded = true;

  /* ---------------- Hebrew numerals ---------------- */

  const HEB_VAL = {
    'א': 1, 'ב': 2, 'ג': 3, 'ד': 4, 'ה': 5, 'ו': 6, 'ז': 7, 'ח': 8, 'ט': 9,
    'י': 10, 'כ': 20, 'ל': 30, 'מ': 40, 'נ': 50, 'ס': 60, 'ע': 70, 'פ': 80,
    'צ': 90, 'ק': 100, 'ר': 200, 'ש': 300, 'ת': 400
  };

  // "כ״ב" / 'י"ט' / "ה׳" -> number. Returns null when empty.
  function hebToInt(tok) {
    if (!tok) return null;
    const clean = tok.replace(/[״"”׳'’]/g, '');
    let n = 0;
    for (const ch of clean) n += HEB_VAL[ch] || 0;
    return n > 0 ? n : null;
  }

  // A Hebrew numeral with gershayim/geresh: כ״ב, רמ״ו, ה׳
  const NUM = '[א-ת]{1,2}[״"”][א-ת]{1,2}|[א-ת][׳\'’]';

  // Same, but also bare letters (פ"י leaves a bare י once the quote is read
  // with the prefix letter; פרשתנו citations write טו, א with no marks at all).
  const BARENUM = '[א-ת]{1,2}(?:[״"”][א-ת]{1,2})?|[א-ת][׳\'’]';

  /* ---------------- Rambam: הל׳ <section> פ״X ה״Y ----------------
   * Key: the section name as cited in Chabad footnotes (both full names and
   * common shorthands). Value: the section's title on Sefaria, where the URL
   * is https://www.sefaria.org/Mishneh_Torah,_<Title with underscores>.<perek>.<halacha>
   * Every value below was verified against the live Sefaria API (Dec 2026).
   * ------------------------------------------------------------------ */

  const RAMBAM_SECTIONS = {
    'יסודי התורה': 'Foundations of the Torah',
    'יסה״ת': 'Foundations of the Torah',
    'דעות': 'Human Dispositions',
    'תלמוד תורה': 'Torah Study',
    'ת״ת': 'Torah Study',
    'עבודה זרה': 'Foreign Worship and Customs of the Nations',
    'עבודת כוכבים': 'Foreign Worship and Customs of the Nations',
    'עכו״ם': 'Foreign Worship and Customs of the Nations',
    'תשובה': 'Repentance',
    'קריאת שמע': 'Reading the Shema',
    'קר״ש': 'Reading the Shema',
    'תפילה': 'Prayer and the Priestly Blessing',
    'תפילין': 'Tefillin, Mezuzah and the Torah Scroll',
    'תמ״ו': 'Tefillin, Mezuzah and the Torah Scroll',
    'ציצית': 'Fringes',
    'ברכות': 'Blessings',
    'מילה': 'Circumcision',
    'שבת': 'Sabbath',
    'עירובין': 'Eruvin',
    'שביתת עשור': 'Rest on the Tenth of Tishrei',
    'יום טוב': 'Rest on a Holiday',
    'יו״ט': 'Rest on a Holiday',
    'חמץ ומצה': 'Leavened and Unleavened Bread',
    'שופר': 'Shofar, Sukkah and Lulav',
    'שוסו״ל': 'Shofar, Sukkah and Lulav',
    'שקלים': 'Shekalim',
    'קידוש החודש': 'Sanctification of the New Month',
    'תעניות': 'Fasts',
    'מגילה וחנוכה': 'Scroll of Esther and Hanukkah',
    'מגילה': 'Scroll of Esther and Hanukkah',
    'אישות': 'Marriage',
    'גירושין': 'Divorce',
    'ייבום': 'Levirate Marriage and Release',
    'נערה בתולה': 'Virgin Maiden',
    'סוטה': 'Woman Suspected of Infidelity',
    'איסורי ביאה': 'Forbidden Intercourse',
    'מאכלות אסורות': 'Forbidden Foods',
    'מא״א': 'Forbidden Foods',
    'שחיטה': 'Ritual Slaughter',
    'שבועות': 'Oaths',
    'נדרים': 'Vows',
    'נזירות': 'Nazariteship',
    'ערכין': 'Appraisals and Devoted Property',
    'כלאים': 'Diverse Species',
    'מתנות עניים': 'Gifts to the Poor',
    'תרומות': 'Heave Offerings',
    'מעשרות': 'Tithes',
    'מעשר שני': "Second Tithes and Fourth Year's Fruit",
    'מעשר': 'Tithes',
    'ביכורים': 'First Fruits and other Gifts to Priests Outside the Sanctuary',
    'שמיטה ויובל': 'Sabbatical Year and the Jubilee',
    'שמיטה': 'Sabbatical Year and the Jubilee',
    'בית הבחירה': 'The Chosen Temple',
    'ביאת מקדש': 'Admission into the Sanctuary',
    'פסולי המוקרבין': 'Sacrifices Rendered Unfit',
    'פסולי המוקרבים': 'Sacrifices Rendered Unfit',
    'עבודת יום הכפורים': 'Service on the Day of Atonement',
    'מעילה': 'Trespass',
    'קרבן פסח': 'Paschal Offering',
    'חגיגה': 'Festival Offering',
    'בכורות': 'Firstlings',
    'שגגות': 'Offerings for Unintentional Transgressions',
    'תמידין': 'Daily Offerings and Additional Offerings',
    'תמידים': 'Daily Offerings and Additional Offerings',
    'נזקי ממון': 'Damages to Property',
    'גניבה': 'Theft',
    'גזילה ואבדה': 'Robbery and Lost Property',
    'חובל ומזיק': 'One Who Injures a Person or Property',
    'רוצח ושמירת נפש': 'Murderer and the Preservation of Life',
    'רוצח': 'Murderer and the Preservation of Life',
    'מכירה': 'Sales',
    'זכייה ומתנה': 'Ownerless Property and Gifts',
    'שכנים': 'Neighbors',
    'שלוחין ושותפין': 'Agents and Partners',
    'שלוחין': 'Agents and Partners',
    'עבדים': 'Slaves',
    'שכירות': 'Hiring',
    'שאלה ופיקדון': 'Borrowing and Deposit',
    'מלווה ולווה': 'Creditor and Debtor',
    'טוען ונטען': 'Plaintiff and Defendant',
    'נחלות': 'Inheritances',
    'סנהדרין': 'The Sanhedrin and the Penalties within their Jurisdiction',
    'עדות': 'Testimony',
    'ממרים': 'Rebels',
    'אבילות': 'Mourning',
    'אבל': 'Mourning',
    'מלכים ומלחמות': 'Kings and Wars',
    'מלכים': 'Kings and Wars',
    'טומאת מת': 'Defilement by a Corpse',
    'טומאת צרעת': 'Defilement by Leprosy',
    'שאר אבות הטומאות': 'Other Sources of Defilement',
    'מקואות': 'Immersion Pools',
    'מחוסרי כפרה': 'Offerings for Those with Incomplete Atonement'
  };

  // Longest key first, so "מעשר שני" wins over "מעשר".
  const RAMBAM_KEYS = Object.keys(RAMBAM_SECTIONS).sort((a, b) => b.length - a.length);

  function flexify(s) {
    // Let a table key written with ״/׳ also match " and ' in the page text.
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
            .replace(/״/g, '[״"”]')
            .replace(/׳/g, '[׳\'’]');
  }

  const RAMBAM_RE = new RegExp(
    '(?:רמב[״"”]ם,?\\s*)?הל[׳\'’]\\s*(' + RAMBAM_KEYS.map(flexify).join('|') + ')' +
    '\\s+(?:ר?פ[״"”]|פרק\\s+)(' + BARENUM + ')' +
    '(?:\\s+(?:ו?ה[״"”]|הלכה\\s+)(' + BARENUM + '))?', 'g');

  /* ---------------- Likkutei Sichos: לקו״ש ח״X עמ׳ Y ----------------
   * Volume -> HebrewBooks book ID (all 39 volumes, verified Dec 2026).
   * Links open the sefer's page on HebrewBooks (the exact printed page is
   * shown in the link's tooltip; PDF page numbers don't match printed pages,
   * so we don't deep-link pages yet).
   * NOTE: volume 5's scan on HebrewBooks stops at p. 178 (their known issue).
   * ------------------------------------------------------------------ */

  const LIK_SICHOS_VOLUMES = {
    1: 14924, 2: 14925, 3: 15851, 4: 14927, 5: 14928, 6: 15967, 7: 14930,
    8: 14931, 9: 16027, 10: 15861, 11: 14936, 12: 15804, 13: 15826,
    14: 15812, 15: 14933, 16: 14934, 17: 16025, 18: 15975, 19: 14942,
    20: 14943, 21: 14944, 22: 14945, 23: 14946, 24: 14947, 25: 14948,
    26: 14949, 27: 14950, 28: 15916, 29: 14952, 30: 14953, 31: 15903,
    32: 15904, 33: 14956, 34: 15930, 35: 15959, 36: 14959, 37: 14960,
    38: 15838, 39: 14962
  };

  const LIK_SICHOS_RE = new RegExp(
    'לקו[״"”]ש\\s+ח([א-ת]{0,2}[״"”]?[א-ת]{1,2})\\s*ע(?:מ)?[׳\'’]?\\s*(\\d{1,3}|' + NUM + ')', 'g');

  /* ---------------- Shulchan Aruch: (טו)שו״ע יו״ד סרמ״ו סעיף כ ------- */

  const SA_SECTIONS = {
    'או״ח': 'Orach Chayim',
    'יו״ד': 'Yoreh Deah',
    'אה״ע': 'Even HaEzer',
    'חו״מ': 'Choshen Mishpat'
  };

  const SA_RE = new RegExp(
    '(טושו[״"”]ע|שו[״"”]ע)\\s+(או[״"”]ח|יו[״"”]ד|אה[״"”]ע|חו[״"”]מ)\\s+' +
    'ס(' + NUM + ')\\s+סעיף\\s+(' + NUM + '|[א-ת]{1,2})', 'g');

  /* ---------------- פרשתנו (this parsha) ----------------
   * Resolved from the sicha title (<h1>): "לך לך ב" -> לך לך -> Genesis.
   * Only applied when the title matches a known parsha name.
   * ------------------------------------------------------ */

  const PARSHA_CHUMASH = {
    'בראשית': 'Genesis', 'נח': 'Genesis', 'לך לך': 'Genesis', 'וירא': 'Genesis',
    'חיי שרה': 'Genesis', 'תולדות': 'Genesis', 'ויצא': 'Genesis', 'וישלח': 'Genesis',
    'וישב': 'Genesis', 'מקץ': 'Genesis', 'ויגש': 'Genesis', 'ויחי': 'Genesis',
    'שמות': 'Exodus', 'וארא': 'Exodus', 'בא': 'Exodus', 'בשלח': 'Exodus',
    'יתרו': 'Exodus', 'משפטים': 'Exodus', 'תרומה': 'Exodus', 'תצוה': 'Exodus',
    'כי תשא': 'Exodus', 'ויקהל': 'Exodus', 'פקודי': 'Exodus',
    'ויקרא': 'Leviticus', 'צו': 'Leviticus', 'שמיני': 'Leviticus', 'תזריע': 'Leviticus',
    'מצרע': 'Leviticus', 'אחרי מות': 'Leviticus', 'קדושים': 'Leviticus', 'אמר': 'Leviticus',
    'בהר': 'Leviticus', 'בחוקתי': 'Leviticus',
    'במדבר': 'Numbers', 'נשא': 'Numbers', 'בהעלותך': 'Numbers', 'שלח': 'Numbers',
    'קרח': 'Numbers', 'חוקת': 'Numbers', 'בלק': 'Numbers', 'פנחס': 'Numbers',
    'מטות': 'Numbers', 'מסעי': 'Numbers',
    'דברים': 'Deuteronomy', 'ואתחנן': 'Deuteronomy', 'עקב': 'Deuteronomy', 'ראה': 'Deuteronomy',
    'שופטים': 'Deuteronomy', 'כי תצא': 'Deuteronomy', 'כי תבוא': 'Deuteronomy',
    'נצבים': 'Deuteronomy', 'וילך': 'Deuteronomy', 'האזינו': 'Deuteronomy',
    'וזאת הברכה': 'Deuteronomy'
  };

  const PARSHANU_RE = new RegExp(
    'פרשתנו\\s*\\(?\\s*(' + BARENUM + ')\\s*[,،]\\s*(' + BARENUM + ')\\s*\\)?', 'g');

  function currentChumash() {
    const h1 = document.querySelector('.text-content-wrapper h1, h1');
    if (!h1) return null;
    const title = h1.textContent.trim();
    const names = Object.keys(PARSHA_CHUMASH).sort((a, b) => b.length - a.length);
    for (const name of names) {
      if (title === name || title.startsWith(name + ' ')) return PARSHA_CHUMASH[name];
    }
    return null;
  }

  /* ---------------- link-building engine ---------------- */

  function makeAnchor(text, url, title) {
    const a = document.createElement('a');
    a.className = 'mekoros-ref';
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.title = title;
    a.textContent = text;
    return a;
  }

  // Apply `regex` to every text node under root (skipping existing links),
  // wrapping each match in an anchor built by `build(matchArray)`.
  function linkify(root, regex, build) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        // Global regexes keep lastIndex between calls; reset before test()
        // or every other matching text node gets skipped.
        regex.lastIndex = 0;
        if (!node.nodeValue || !regex.test(node.nodeValue)) return NodeFilter.FILTER_REJECT;
        if (node.parentElement && node.parentElement.closest('a')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      regex.lastIndex = 0;
      const frag = document.createDocumentFragment();
      let last = 0, m, text = node.nodeValue;
      while ((m = regex.exec(text)) !== null) {
        const built = build(m);
        if (!built) continue;
        if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        frag.appendChild(built);
        last = m.index + m[0].length;
      }
      if (last === 0) continue;
      if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
      node.parentNode.replaceChild(frag, node);
    }
  }

  function enhance(root) {
    const fresh = root.querySelectorAll('p:not([data-mekoros])');
    if (!fresh.length) return false;
    fresh.forEach((p) => { p.dataset.mekoros = '1'; });
    // 1. לקו״ש -> HebrewBooks
    linkify(root, LIK_SICHOS_RE, (m) => {
      const vol = hebToInt(m[1]);
      const page = /^\d+$/.test(m[2]) ? parseInt(m[2], 10) : hebToInt(m[2]);
      const id = vol && LIK_SICHOS_VOLUMES[vol];
      if (!id) return null;
      return makeAnchor(m[0], 'https://hebrewbooks.org/' + id,
        'ליקוטי שיחות חלק ' + vol + (page ? ' עמ׳ ' + page : '') + ' · HebrewBooks');
    });

    // 2. Rambam shorthand -> Sefaria
    linkify(root, RAMBAM_RE, (m) => {
      const section = RAMBAM_SECTIONS[m[1].replace(/["”]/g, '״').replace(/['’]/g, '׳')];
      const perek = hebToInt(m[2]);
      const halacha = m[3] ? hebToInt(m[3]) : null;
      if (!section || !perek) return null;
      const path = 'Mishneh_Torah,_' + section.replace(/ /g, '_') + '.' + perek + (halacha ? '.' + halacha : '');
      return makeAnchor(m[0], 'https://www.sefaria.org/' + encodeURI(path) + '?lang=he',
        'רמב״ם, ' + m[1] + ' ' + m[2] + (halacha ? ' ' + m[3] : '') + ' · Sefaria');
    });

    // 3. Shulchan Aruch -> Sefaria
    linkify(root, SA_RE, (m) => {
      const sectionKey = m[2].replace(/["”]/g, '״');
      const section = SA_SECTIONS[sectionKey];
      const siman = hebToInt(m[3]);
      const seif = hebToInt(m[4]);
      if (!section || !siman || !seif) return null;
      const path = 'Shulchan_Arukh,_' + section.replace(/ /g, '_') + '.' + siman + '.' + seif;
      return makeAnchor(m[0], 'https://www.sefaria.org/' + encodeURI(path) + '?lang=he',
        'שולחן ערוך ' + m[2] + ' ' + m[3] + ' סעיף ' + m[4] + ' · Sefaria');
    });

    // 4. פרשתנו -> Sefaria (only when the sicha's parsha is known)
    const chumash = currentChumash();
    if (chumash) {
      linkify(root, PARSHANU_RE, (m) => {
        const ch = hebToInt(m[1]);
        const v = hebToInt(m[2]);
        if (!ch || !v) return null;
        return makeAnchor(m[0], 'https://www.sefaria.org/' + chumash + '.' + ch + '.' + v + '?lang=he',
          'פרשתנו ' + m[1] + ', ' + m[2] + ' · Sefaria');
      });
    }
    return true;
  }

  /* ---------------- Sefaria Linker (catches everything else) -------- */

  let sefariaRequested = false;

  function runSefaria() {
    try {
      if (window.sefaria && typeof window.sefaria.link === 'function') {
        window.sefaria.link({
          mode: 'popup-click',
          whitelistSelector: '#footnotes-pane',
          dynamic: true,
          contentLang: 'bilingual',
          interfaceLang: 'hebrew'
        });
      }
    } catch (e) { /* keep the page as-is */ }
  }

  function loadSefaria() {
    if (sefariaRequested) return;
    sefariaRequested = true;
    const s = document.createElement('script');
    s.src = 'https://www.sefaria.org/linker.v3.js';
    s.charset = 'utf-8';
    s.onload = runSefaria;
    document.head.appendChild(s);
  }

  /* ---------------- wiring: SPA load + live footnote pane ------------ */

  const STYLE = `
    #footnotes-pane a.mekoros-ref,
    #footnotes-pane a.mekoros-ref:visited,
    #footnotes-pane a.sefaria-ref,
    #footnotes-pane a.sefaria-ref:visited {
      color: inherit;
      text-decoration: underline dotted;
      text-underline-offset: 3px;
    }
    #footnotes-pane a.mekoros-ref:hover,
    #footnotes-pane a.sefaria-ref:hover {
      text-decoration-style: solid;
    }
  `;

  function injectStyle() {
    if (document.getElementById('mekoros-style')) return;
    const el = document.createElement('style');
    el.id = 'mekoros-style';
    el.textContent = STYLE;
    document.head.appendChild(el);
  }

  const observedPanes = new WeakSet();
  let sefariaTimer = null;

  function scheduleSefaria() {
    clearTimeout(sefariaTimer);
    sefariaTimer = setTimeout(runSefaria, 600);
  }

  // Work only on paragraphs not yet processed. Sefaria's own link wraps fire
  // our observers too; with nothing new to do we stay quiet, so there is no
  // enhance -> mutate -> observe -> enhance loop.
  function enhanceAll() {
    injectStyle();
    let didWork = false;
    document.querySelectorAll('#footnotes-pane').forEach((pane) => {
      if (!pane.querySelector('p')) return;
      if (enhance(pane)) didWork = true;
      if (!observedPanes.has(pane)) {
        observedPanes.add(pane);
        // The viewer re-renders the pane as you scroll (dynamic mode).
        new MutationObserver(() => {
          if (enhance(pane)) { loadSefaria(); scheduleSefaria(); }
        }).observe(pane, { childList: true });
      }
    });
    if (didWork) {
      loadSefaria();
      scheduleSefaria();
    }
  }

  // dach.dev is a single-page app: content arrives after page load, and
  // moving between sichos changes the URL without a reload. Re-check on
  // URL changes and when unprocessed footnote paragraphs appear.
  let lastPath = location.pathname;
  const bootObserver = new MutationObserver(() => {
    if (location.pathname !== lastPath) {
      lastPath = location.pathname;
      sefariaRequested = false;
    }
    if (document.querySelector('#footnotes-pane p:not([data-mekoros])')) enhanceAll();
  });
  bootObserver.observe(document.body, { childList: true, subtree: true });

  enhanceAll();
})();
