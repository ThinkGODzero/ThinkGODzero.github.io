/**
 * Syncs Published Notion pages from the "Blog Archive (Study & Insight)" database
 * into src/content/blog/ (MDX with KaTeX math) and downloads expiring Notion images locally
 * into public/images/notion/ so published figures never break.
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

function richTextToMarkdown(richTexts = []) {
  return richTexts
    .map((rt) => {
      if (rt.type === 'equation') {
        return `$${rt.equation.expression}$`;
      }
      let text = rt.plain_text || '';
      const ann = rt.annotations || {};
      if (ann.code) text = `\`${text}\``;
      if (ann.bold) text = `**${text}**`;
      if (ann.italic) text = `*${text}*`;
      if (ann.strikethrough) text = `~~${text}~~`;
      if (rt.href) text = `[${text}](${rt.href})`;
      return text;
    })
    .join('');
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

async function fetchAllBlocks(blockId) {
  const blocks = [];
  let cursor;
  do {
    const qs = cursor ? `?start_cursor=${cursor}&page_size=100` : '?page_size=100';
    const data = await notionFetch(`/blocks/${blockId}/children${qs}`);
    blocks.push(...data.results);
    cursor = data.has_more ? data.next_cursor : undefined;
  } while (cursor);
  return blocks;
}

async function blocksToMarkdown(blocks, slug) {
  const lines = [];
  for (const b of blocks) {
    const type = b.type;
    const val = b[type];
    switch (type) {
      case 'paragraph': {
        const text = richTextToMarkdown(val.rich_text);
        lines.push(text ? `${text}\n` : '');
        break;
      }
      case 'heading_1':
        lines.push(`## ${richTextToMarkdown(val.rich_text)}\n`);
        break;
      case 'heading_2':
        lines.push(`## ${richTextToMarkdown(val.rich_text)}\n`);
        break;
      case 'heading_3':
        lines.push(`### ${richTextToMarkdown(val.rich_text)}\n`);
        break;
      case 'bulleted_list_item':
        lines.push(`- ${richTextToMarkdown(val.rich_text)}`);
        break;
      case 'numbered_list_item':
        lines.push(`1. ${richTextToMarkdown(val.rich_text)}`);
        break;
      case 'quote':
        lines.push(`> ${richTextToMarkdown(val.rich_text)}\n`);
        break;
      case 'callout':
        lines.push(`> ${richTextToMarkdown(val.rich_text)}\n`);
        break;
      case 'equation':
        lines.push(`$$\n${val.expression}\n$$\n`);
        break;
      case 'code': {
        const lang = val.language && val.language !== 'plain text' ? val.language : '';
        lines.push(`\`\`\`${lang}\n${richTextToMarkdown(val.rich_text)}\n\`\`\`\n`);
        break;
      }
      case 'divider':
        lines.push(`---\n`);
        break;
      case 'image': {
        const imgUrl = val.type === 'file' ? val.file.url : val.external?.url;
        if (imgUrl) {
          const localPath = await downloadImage(imgUrl, slug);
          const caption = richTextToMarkdown(val.caption || []);
          lines.push(`![${caption || slug}](${localPath})\n`);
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

function escapeYaml(str) {
  return String(str).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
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
    const lang = propText(props.Language) === 'ko' ? 'ko' : 'en';
    const archive = propText(props.Archive) === 'study' ? 'study' : 'insight';
    const rawSlug = propText(props.Slug) || page.id.replace(/-/g, '').slice(0, 12);
    const slug = rawSlug.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '');
    const subject = propText(props.Subject);
    const topic = propText(props.Topic);
    const tag = propText(props.Tag) || subject || topic || (lang === 'ko' ? '노트' : 'Note');
    const summary = propText(props.Summary) || title;
    const date = (propText(props.Date) || page.created_time || new Date().toISOString()).slice(0, 10);
    const draft = Boolean(propText(props.Draft));

    if (!title || !slug) continue;

    const blocks = await fetchAllBlocks(page.id);
    const body = await blocksToMarkdown(blocks, slug);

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

    const outPath = path.join(BLOG_DIR, `${slug}.${lang}.mdx`);
    fs.writeFileSync(outPath, `${fmLines.join('\n')}${body}`, 'utf8');
    console.log(`[sync-notion] Synced ${path.basename(outPath)}`);
  }
}

main().catch((err) => {
  console.error('[sync-notion] Failed:', err);
  process.exit(1);
});
