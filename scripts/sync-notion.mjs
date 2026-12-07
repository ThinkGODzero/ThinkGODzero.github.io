/**
 * Syncs Published Notion pages from the "Blog Archive (Study & Insight)" database
 * into src/content/blog/ (MDX with KaTeX math) and downloads expiring Notion images locally
 * into public/images/notion/ so published figures never break.
 *
 * Supported workflows:
 *   1. Nested Notion toggles (`toggle` blocks & toggleable headings) are rendered as
 *      interactive `<details class="note-toggle">` sections on the website.
 *   2. Single-page bilingual writing: set Language = "both" or put `한국어`/`KR` and
 *      `English`/`EN` toggles (or headings) inside one Notion page (plus optional
 *      `Title (EN)` / `Summary (EN)` properties or `국문 | English` titles) to auto-generate
 *      both `<slug>.ko.mdx` and `<slug>.en.mdx` for instant EN | KR switching.
 *   3. Classic paired rows: two rows (`Language = ko` & `Language = en`) sharing the same `Slug`.
 *
 * Required environment variables:
 *   NOTION_TOKEN            - Notion Internal Integration Secret
 *   NOTION_BLOG_DATABASE_ID - Database ID (default: 42c897bcf10b81d9aabfcc7fe72d3655)
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const NOTION_TOKEN = process.env.NOTION_TOKEN;
const BLOG_DB_ID = process.env.NOTION_BLOG_DATABASE_ID || '42c897bcf10b81d9aabfcc7fe72d3655';
const NOTION_VERSION = '2022-06-28';

const BLOG_DIR = path.resolve('src/content/blog');
const IMG_DIR = path.resolve('public/images/notion');

const SUBJECT_TAGS = {
  electromagnetism: { en: 'Electromagnetism', ko: '전자기학' },
  'antenna-theory': { en: 'Antenna Theory', ko: '안테나 이론' },
  'microwave-theory': { en: 'Microwave Theory', ko: '마이크로파 이론' },
  'quantum-optics': { en: 'Quantum Optics', ko: '양자광학' },
  ai: { en: 'AI', ko: 'AI' },
};

if (!NOTION_TOKEN) {
  console.log('[sync-notion] NOTION_TOKEN is not set — skipping Notion sync and using local MDX files.');
  process.exit(0);
}

async function notionFetch(endpoint, options = {}) {
  const res = await fetch(`https://api.notion.com/v1${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${NOTION_TOKEN}`,
      'Notion-Version': NOTION_VERSION,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Notion API ${res.status} on ${endpoint}: ${text}`);
  }
  return res.json();
}

function hasHangul(str = '') {
  return /[가-힣]/.test(str);
}

function plainText(richTexts = []) {
  return richTexts.map((rt) => rt.plain_text || '').join('').trim();
}

/**
 * Escapes raw HTML-like tags outside of `$...$` math and `` `...` `` inline code
 * while keeping LaTeX braces `{}` and math comparisons (`a < b`) intact.
 */
function escapeHtmlTags(text) {
  if (!text) return '';
  const parts = text.split(/(`[^`]*`|\$\$[\s\S]*?\$\$|\$[^$\n]+\$)/g);
  return parts
    .map((part, i) => {
      if (i % 2 === 1) return part; // Preserve inline code & math verbatim
      return part.replace(/<(?=[A-Za-z/!])/g, '&lt;');
    })
    .join('');
}

function richTextToMarkdown(richTexts = []) {
  return richTexts
    .map((rt) => {
      if (rt.type === 'equation') {
        return `$${rt.equation.expression}$`;
      }
      const raw = rt.plain_text || '';
      const ann = rt.annotations || {};
      if (ann.code) {
        return `\`${raw}\``;
      }
      let text = escapeHtmlTags(raw);
      if (ann.bold) text = `<strong>${text}</strong>`;
      if (ann.italic) text = `<em>${text}</em>`;
      if (ann.strikethrough) text = `<del>${text}</del>`;
      if (rt.href) text = `[${text}](${rt.href})`;
      return text;
    })
    .join('');
}

/**
 * Detects standalone language markers on Notion toggle/heading labels, e.g.:
 *   "한국어", "KR", "[KR]", "🇰🇷 한국어", "KO", "국문" -> 'ko'
 *   "English", "EN", "[EN]", "🇺🇸 English", "영어", "영문" -> 'en'
 */
function detectLangMarker(label = '') {
  const cleaned = label
    .replace(/[\u{1F1E6}-\u{1F1FF}\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu, '')
    .replace(/^[\s\[\]()【】<>#:*\-–—]+|[\s\[\]()【】<>#:*\-–—]+$/g, '')
    .trim();
  if (/^(kr|ko|kor|korean|한국어|국문)$/i.test(cleaned)) return 'ko';
  if (/^(en|eng|english|영어|영문)$/i.test(cleaned)) return 'en';
  return null;
}

/**
 * Splits bilingual labels written as "한국어 제목 | English Title" (or vice versa)
 * ONLY when one side contains Hangul and the other does not, so technical math like
 * "P(A | B)" is never split accidentally.
 */
function splitBilingualLabel(label = '', targetLang = null) {
  if (!label || !targetLang || !label.includes('|')) return label;
  const parts = label.split(/\s*\|\s*/);
  if (parts.length !== 2) return label;
  const [a, b] = parts;
  const aKo = hasHangul(a);
  const bKo = hasHangul(b);
  if (aKo && !bKo) return targetLang === 'ko' ? a : b;
  if (!aKo && bKo) return targetLang === 'ko' ? b : a;
  return label;
}

async function downloadImage(url, slug) {
  fs.mkdirSync(IMG_DIR, { recursive: true });
  const hash = crypto.createHash('sha1').update(url.split('?')[0]).digest('hex').slice(0, 10);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to download Notion image (${res.status})`);
  const ct = res.headers.get('content-type') || '';
  const ext = ct.includes('png') ? '.png' : ct.includes('webp') ? '.webp' : ct.includes('gif') ? '.gif' : '.jpg';
  const filename = `${slug}-${hash}${ext}`;
  const outPath = path.join(IMG_DIR, filename);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(outPath, buf);
  return `/images/notion/${filename}`;
}

async function fetchBlockTree(blockId, depth = 0) {
  if (depth > 8) return [];
  const blocks = [];
  let cursor;
  do {
    const qs = cursor ? `?start_cursor=${cursor}&page_size=100` : '?page_size=100';
    const data = await notionFetch(`/blocks/${blockId}/children${qs}`);
    blocks.push(...data.results);
    cursor = data.has_more ? data.next_cursor : undefined;
  } while (cursor);

  for (const b of blocks) {
    if (b.has_children && b.type !== 'child_page' && b.type !== 'child_database') {
      b._children = await fetchBlockTree(b.id, depth + 1);
    } else {
      b._children = [];
    }
  }
  return blocks;
}

function scanBilingualMarkers(blocks) {
  let hasKo = false;
  let hasEn = false;
  for (const b of blocks) {
    const val = b[b.type];
    if (b.type === 'toggle' || b.type === 'heading_1' || b.type === 'heading_2' || b.type === 'heading_3') {
      const marker = detectLangMarker(plainText(val?.rich_text));
      if (marker === 'ko') hasKo = true;
      if (marker === 'en') hasEn = true;
    }
    if (b._children?.length) {
      const childScan = scanBilingualMarkers(b._children);
      if (childScan.hasKo) hasKo = true;
      if (childScan.hasEn) hasEn = true;
    }
  }
  return { hasKo, hasEn };
}

function extractPlainTextTree(blocks) {
  let out = '';
  for (const b of blocks) {
    const val = b[b.type];
    if (val?.rich_text) out += ' ' + plainText(val.rich_text);
    if (b._children?.length) out += ' ' + extractPlainTextTree(b._children);
  }
  return out;
}

function indentBlock(md, spaces = 2) {
  const pad = ' '.repeat(spaces);
  return md
    .split('\n')
    .map((line) => (line.trim() ? `${pad}${line}` : ''))
    .join('\n');
}

async function renderToggleBlock(summaryMd, children, slug, targetLang, headingLevel = 0) {
  let effectiveSummary = (summaryMd || '').trim();
  let effectiveChildren = children;

  // Defensive fallback: if Notion left a toggle title empty and placed the label in its first child
  if (!effectiveSummary && effectiveChildren.length > 0) {
    const first = effectiveChildren[0];
    const firstVal = first?.[first.type];
    if (
      firstVal?.rich_text?.length &&
      (!first._children || first._children.length === 0) &&
      ['paragraph', 'numbered_list_item', 'bulleted_list_item', 'heading_1', 'heading_2', 'heading_3'].includes(first.type)
    ) {
      effectiveSummary = richTextToMarkdown(firstVal.rich_text).trim();
      effectiveChildren = effectiveChildren.slice(1);
    }
  }

  const childMd = effectiveChildren.length ? (await blocksToMarkdown(effectiveChildren, slug, targetLang)).trim() : '';
  const childScan = scanBilingualMarkers(effectiveChildren);
  // If this toggle only wrapped language-specific sub-blocks and none match targetLang, omit it
  if (targetLang && !childMd && (childScan.hasKo || childScan.hasEn)) {
    return '';
  }

  const levelClass = headingLevel > 0 ? ` note-toggle--h${headingLevel}` : '';
  const summaryText = splitBilingualLabel(effectiveSummary, targetLang) || (targetLang === 'ko' ? '세부 내용' : 'Details');

  if (!childMd) {
    return `<details class="note-toggle${levelClass}">\n<summary>${summaryText}</summary>\n</details>\n`;
  }

  return (
    `<details class="note-toggle${levelClass}">\n` +
    `<summary>${summaryText}</summary>\n` +
    `<div class="note-toggle-body">\n\n` +
    `${childMd}\n\n` +
    `</div>\n` +
    `</details>\n`
  );
}

async function blocksToMarkdown(blocks, slug, targetLang = null) {
  const lines = [];
  let activeHeadingLang = null;

  for (const b of blocks) {
    const type = b.type;
    const val = b[type];
    const children = b._children || [];

    // Handle language marker headings (non-toggleable) that partition sibling blocks
    if ((type === 'heading_1' || type === 'heading_2' || type === 'heading_3') && !val?.is_toggleable && !children.length) {
      const marker = detectLangMarker(plainText(val?.rich_text));
      if (marker) {
        activeHeadingLang = marker;
        continue;
      }
    }

    // Handle language marker toggles (or toggleable headings) that wrap language content
    if (type === 'toggle' || ((type === 'heading_1' || type === 'heading_2' || type === 'heading_3') && (val?.is_toggleable || children.length > 0))) {
      const marker = detectLangMarker(plainText(val?.rich_text));
      if (marker) {
        if (!targetLang || marker === targetLang) {
          const inner = (await blocksToMarkdown(children, slug, targetLang)).trim();
          if (inner) lines.push(`${inner}\n`);
        }
        continue;
      }
    }

    // Skip sibling blocks belonging to the other language section
    if (targetLang && activeHeadingLang && activeHeadingLang !== targetLang) {
      continue;
    }

    switch (type) {
      case 'paragraph': {
        const text = richTextToMarkdown(val.rich_text);
        if (text) lines.push(`${text}\n`);
        if (children.length) {
          const nested = (await blocksToMarkdown(children, slug, targetLang)).trim();
          if (nested) lines.push(`${nested}\n`);
        }
        break;
      }
      case 'heading_1':
      case 'heading_2':
      case 'heading_3': {
        const level = type === 'heading_1' ? 1 : type === 'heading_2' ? 2 : 3;
        const headingMd = richTextToMarkdown(val.rich_text);
        if (val.is_toggleable || children.length > 0) {
          const rendered = await renderToggleBlock(headingMd, children, slug, targetLang, level);
          if (rendered) lines.push(rendered);
        } else {
          const prefix = level === 3 ? '###' : '##';
          lines.push(`${prefix} ${splitBilingualLabel(headingMd, targetLang)}\n`);
        }
        break;
      }
      case 'toggle': {
        const rendered = await renderToggleBlock(richTextToMarkdown(val.rich_text), children, slug, targetLang, 0);
        if (rendered) lines.push(rendered);
        break;
      }
      case 'bulleted_list_item': {
        lines.push(`- ${richTextToMarkdown(val.rich_text)}`);
        if (children.length) {
          const nested = (await blocksToMarkdown(children, slug, targetLang)).trim();
          if (nested) lines.push(indentBlock(nested, 2));
        }
        break;
      }
      case 'numbered_list_item': {
        lines.push(`1. ${richTextToMarkdown(val.rich_text)}`);
        if (children.length) {
          const nested = (await blocksToMarkdown(children, slug, targetLang)).trim();
          if (nested) lines.push(indentBlock(nested, 3));
        }
        break;
      }
      case 'to_do': {
        const box = val.checked ? 'x' : ' ';
        lines.push(`- [${box}] ${richTextToMarkdown(val.rich_text)}`);
        if (children.length) {
          const nested = (await blocksToMarkdown(children, slug, targetLang)).trim();
          if (nested) lines.push(indentBlock(nested, 2));
        }
        break;
      }
      case 'quote':
      case 'callout': {
        const text = richTextToMarkdown(val.rich_text);
        if (text) lines.push(`> ${text}`);
        if (children.length) {
          const nested = (await blocksToMarkdown(children, slug, targetLang)).trim();
          if (nested) {
            lines.push(
              nested
                .split('\n')
                .map((l) => `> ${l}`)
                .join('\n')
            );
          }
        }
        lines.push('');
        break;
      }
      case 'equation':
        lines.push(`$$\n${val.expression}\n$$\n`);
        break;
      case 'code': {
        const lang = val.language && val.language !== 'plain text' ? val.language : '';
        const codePlain = plainText(val.rich_text);
        lines.push(`\`\`\`${lang}\n${codePlain}\n\`\`\`\n`);
        break;
      }
      case 'divider':
        lines.push(`---\n`);
        break;
      case 'bookmark': {
        if (val?.url) {
          const caption = richTextToMarkdown(val.caption || []) || val.url;
          lines.push(`[${caption}](${val.url})\n`);
        }
        break;
      }
      case 'image': {
        const imgUrl = val.type === 'file' ? val.file.url : val.external?.url;
        if (imgUrl) {
          const localPath = await downloadImage(imgUrl, slug);
          const caption = plainText(val.caption || []).replace(/[\[\]]/g, '');
          lines.push(`![${caption || slug}](${localPath})\n`);
        }
        break;
      }
      case 'table': {
        const rows = children.filter((c) => c.type === 'table_row');
        if (rows.length > 0) {
          const formatRow = (row) =>
            `| ${(row.table_row?.cells || []).map((cell) => richTextToMarkdown(cell).replace(/\|/g, '\\|')).join(' | ')} |`;
          lines.push(formatRow(rows[0]));
          const colCount = rows[0].table_row?.cells?.length || 1;
          lines.push(`| ${Array(colCount).fill('---').join(' | ')} |`);
          for (let i = 1; i < rows.length; i++) {
            lines.push(formatRow(rows[i]));
          }
          lines.push('');
        }
        break;
      }
      case 'column_list':
      case 'column':
      case 'synced_block': {
        if (children.length) {
          const nested = (await blocksToMarkdown(children, slug, targetLang)).trim();
          if (nested) lines.push(`${nested}\n`);
        }
        break;
      }
      default:
        break;
    }
  }
  return lines.join('\n').trim() + '\n';
}

function propText(prop) {
  if (!prop) return '';
  if (prop.type === 'title') return prop.title.map((t) => t.plain_text).join('').trim();
  if (prop.type === 'rich_text') return prop.rich_text.map((t) => t.plain_text).join('').trim();
  if (prop.type === 'select') return prop.select?.name || '';
  if (prop.type === 'checkbox') return Boolean(prop.checkbox);
  if (prop.type === 'date') return prop.date?.start || '';
  return '';
}

function slugify(str = '') {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function escapeYaml(str) {
  return String(str).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

function writeMdxPost({ slug, lang, title, summary, date, archive, subject, topic, tag, draft, body }) {
  const fmLines = [
    '---',
    `title: "${escapeYaml(title)}"`,
    `summary: "${escapeYaml(summary)}"`,
    `date: ${date}`,
    `lang: ${lang}`,
    `translationKey: ${slug}`,
    `archive: ${archive}`,
  ];
  if (archive === 'study' && subject) fmLines.push(`subject: ${subject}`);
  if (archive === 'insight' && topic) fmLines.push(`topic: ${topic}`);
  fmLines.push(`tag: "${escapeYaml(tag)}"`);
  fmLines.push(`draft: ${draft}`);
  fmLines.push('---', '');

  const outPath = path.join(BLOG_DIR, `${slug}.${lang}.md`);
  fs.writeFileSync(outPath, `${fmLines.join('\n')}${body}`, 'utf8');
  console.log(`[sync-notion] Synced ${path.basename(outPath)}`);
}

async function main() {
  const pages = [];
  let cursor;
  do {
    const data = await notionFetch(`/databases/${BLOG_DB_ID}/query`, {
      method: 'POST',
      body: JSON.stringify({
        filter: { property: 'Published', checkbox: { equals: true } },
        start_cursor: cursor,
      }),
    });
    pages.push(...data.results);
    cursor = data.has_more ? data.next_cursor : undefined;
  } while (cursor);

  console.log(`[sync-notion] Found ${pages.length} published page(s) in Notion.`);

  fs.mkdirSync(BLOG_DIR, { recursive: true });

  // Mirror mode: replace local blog MDX files with ONLY the Published pages from Notion
  // so unchecking Published or deleting a row in Notion removes it from the website.
  for (const file of fs.readdirSync(BLOG_DIR)) {
    if (file.endsWith('.mdx') || file.endsWith('.md')) {
      fs.unlinkSync(path.join(BLOG_DIR, file));
    }
  }

  for (const page of pages) {
    const props = page.properties;
    const title = propText(props.Title);
    const titleEnProp = propText(props['Title (EN)']);
    const summaryProp = propText(props.Summary);
    const summaryEnProp = propText(props['Summary (EN)']);
    const langProp = propText(props.Language).toLowerCase();
    const archive = propText(props.Archive) === 'study' ? 'study' : 'insight';
    const subject = propText(props.Subject);
    const topic = propText(props.Topic);
    const tagProp = propText(props.Tag);
    const date = (propText(props.Date) || page.created_time || new Date().toISOString()).slice(0, 10);
    const draft = Boolean(propText(props.Draft));

    if (!title) continue;

    const slug =
      slugify(propText(props.Slug)) ||
      slugify(titleEnProp) ||
      slugify(splitBilingualLabel(title, 'en')) ||
      page.id.replace(/-/g, '').slice(0, 12);

    const blocks = await fetchBlockTree(page.id);
    const { hasKo, hasEn } = scanBilingualMarkers(blocks);

    // Decide whether this Notion row emits one language or both ('ko' + 'en')
    let langsToEmit = [];
    if (langProp === 'both' || (hasKo && hasEn)) {
      langsToEmit = ['ko', 'en'];
    } else if (langProp === 'ko' || langProp === 'en') {
      langsToEmit = [langProp];
    } else if (hasKo && !hasEn) {
      langsToEmit = ['ko'];
    } else if (hasEn && !hasKo) {
      langsToEmit = ['en'];
    } else {
      const sampleText = `${title} ${summaryProp} ${extractPlainTextTree(blocks)}`;
      langsToEmit = [hasHangul(sampleText) ? 'ko' : 'en'];
    }

    const isSinglePageBilingual = langsToEmit.length > 1;

    for (const outLang of langsToEmit) {
      const outTitle =
        outLang === 'en'
          ? titleEnProp || splitBilingualLabel(title, 'en')
          : splitBilingualLabel(title, 'ko');
      const outSummary =
        outLang === 'en'
          ? summaryEnProp || splitBilingualLabel(summaryProp, 'en') || outTitle
          : splitBilingualLabel(summaryProp, 'ko') || outTitle;
      const subjectTag = subject && SUBJECT_TAGS[subject] ? SUBJECT_TAGS[subject][outLang] : '';
      const outTag =
        splitBilingualLabel(tagProp, outLang) ||
        subjectTag ||
        topic ||
        (outLang === 'ko' ? '노트' : 'Note');

      const body = await blocksToMarkdown(blocks, slug, isSinglePageBilingual ? outLang : null);

      writeMdxPost({
        slug,
        lang: outLang,
        title: outTitle,
        summary: outSummary,
        date,
        archive,
        subject,
        topic,
        tag: outTag,
        draft,
        body,
      });
    }
  }
}

main().catch((err) => {
  console.error('[sync-notion] Failed:', err);
  process.exit(1);
});
