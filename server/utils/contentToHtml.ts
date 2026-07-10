function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function isEnglishText(text: string): boolean {
  const clean = text.replace(/[^a-zA-Z\u0600-\u06FF]/g, "");
  if (clean.length === 0) return false;
  const latin = (clean.match(/[a-zA-Z]/g) || []).length;
  return latin / clean.length > 0.5;
}

function renderInlineHtml(text: string): string {
  let result = escapeHtml(text);
  result = result.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  return result;
}

function renderTableHtml(content: string): string {
  const lines = content.trim().split("\n").filter((l) => l.trim());
  if (lines.length < 2) return `<p>${renderInlineHtml(content)}</p>`;

  const parseRow = (line: string) =>
    line
      .split("|")
      .map((c) => c.trim())
      .filter(Boolean);
  const headers = parseRow(lines[0]);
  const startIdx = lines[1]?.includes("---") ? 2 : 1;
  const rows = lines.slice(startIdx).map(parseRow);

  let html = '<table dir="rtl" style="border-collapse:collapse;width:100%;margin:12px 0">';
  html += "<thead><tr>";
  for (const h of headers) {
    html += `<th style="border:1px solid #ddd;padding:8px 12px;text-align:right;font-weight:bold;background:#f5f5f5" dir="auto">${renderInlineHtml(h)}</th>`;
  }
  html += "</tr></thead><tbody>";
  for (const row of rows) {
    html += "<tr>";
    for (const cell of row) {
      html += `<td style="border:1px solid #ddd;padding:8px 12px;text-align:right" dir="auto">${renderInlineHtml(cell)}</td>`;
    }
    html += "</tr>";
  }
  html += "</tbody></table>";
  return html;
}

function renderTextBlockHtml(text: string): string {
  const lines = text.split("\n");
  let html = "";
  let listItems: string[] = [];
  let orderedItems: string[] = [];
  let quoteLines: string[] = [];

  const flushList = () => {
    if (listItems.length > 0) {
      html += "<ul style=\"margin:8px 0;padding-right:24px;list-style:disc\">";
      for (const li of listItems) {
        html += `<li dir="auto" style="margin:4px 0">${renderInlineHtml(li)}</li>`;
      }
      html += "</ul>";
      listItems = [];
    }
  };

  const flushOrderedList = () => {
    if (orderedItems.length > 0) {
      html += "<ol style=\"margin:8px 0;padding-right:24px;list-style:decimal\">";
      for (const li of orderedItems) {
        html += `<li dir="auto" style="margin:4px 0">${renderInlineHtml(li)}</li>`;
      }
      html += "</ol>";
      orderedItems = [];
    }
  };

  const flushQuote = () => {
    if (quoteLines.length > 0) {
      html += '<blockquote style="margin:12px 0;padding:12px 16px;border-right:4px solid #3b82f6;background:#f0f7ff;border-radius:8px">';
      for (const ql of quoteLines) {
        html += `<p dir="auto" style="margin:4px 0;font-style:italic">${renderInlineHtml(ql)}</p>`;
      }
      html += "</blockquote>";
      quoteLines = [];
    }
  };

  const flushAll = () => {
    flushList();
    flushOrderedList();
    flushQuote();
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      flushAll();
      continue;
    }

    if (trimmed.startsWith("> ")) {
      flushList();
      flushOrderedList();
      quoteLines.push(trimmed.slice(2));
    } else if (trimmed.startsWith("# ")) {
      flushAll();
      const hText = trimmed.slice(2);
      html += `<h2 dir="auto" style="font-size:1.4em;font-weight:bold;margin:24px 0 12px">${renderInlineHtml(hText)}</h2>`;
    } else if (trimmed.startsWith("## ")) {
      flushAll();
      const hText = trimmed.slice(3);
      html += `<h3 dir="auto" style="font-size:1.2em;font-weight:bold;margin:20px 0 10px">${renderInlineHtml(hText)}</h3>`;
    } else if (trimmed.startsWith("### ")) {
      flushAll();
      html += `<h4 dir="auto" style="font-size:1.1em;font-weight:bold;margin:16px 0 8px">${renderInlineHtml(trimmed.slice(4))}</h4>`;
    } else if (/^\d+\.\s/.test(trimmed)) {
      flushList();
      flushQuote();
      orderedItems.push(trimmed.replace(/^\d+\.\s/, ""));
    } else if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      flushOrderedList();
      flushQuote();
      listItems.push(trimmed.slice(2));
    } else {
      flushAll();
      html += `<p dir="auto" style="margin:8px 0;line-height:1.8">${renderInlineHtml(trimmed)}</p>`;
    }
  }
  flushAll();
  return html;
}

const BLOCK_LABELS: Record<string, string> = {
  tip: "نصيحة",
  rule: "قاعدة نحوية",
  example: "مثال",
  warning: "تحذير",
  exercise: "تمرين",
  audio: "استماع",
  quiz: "اختبر نفسك",
  dialogue: "محادثة",
};

const BLOCK_COLORS: Record<string, string> = {
  tip: "#dcfce7",
  rule: "#f3e8ff",
  example: "#dbeafe",
  warning: "#fef3c7",
  exercise: "#ffedd5",
  audio: "#e0e7ff",
  quiz: "#fce7f3",
  dialogue: "#f0fdf4",
};

export function articleContentToHtml(contentAr: string | null): string {
  if (!contentAr) return "";

  const blockRegex =
    /:::(example|rule|tip|warning|table|audio|quiz|exercise|dialogue)\n([\s\S]*?):::/g;
  let lastIndex = 0;
  let match;
  let html = "";

  while ((match = blockRegex.exec(contentAr)) !== null) {
    if (match.index > lastIndex) {
      const textBefore = contentAr.slice(lastIndex, match.index).trim();
      if (textBefore) html += renderTextBlockHtml(textBefore);
    }

    const type = match[1];
    const blockContent = match[2].trim();

    if (type === "table") {
      html += renderTableHtml(blockContent);
    } else if (type === "quiz") {
      const lines = blockContent.split("\n");
      const question = lines[0];
      const options = lines.slice(1).filter((l) => l.trim());
      html += `<div style="margin:16px 0;padding:16px;background:${BLOCK_COLORS.quiz || "#fce7f3"};border-radius:12px;border:1px solid #f9a8d4">`;
      html += `<p style="font-weight:bold;margin-bottom:8px">${renderInlineHtml(question)}</p>`;
      html += "<ul style=\"list-style:none;padding:0\">";
      for (const opt of options) {
        const isCorrect = opt.trim().startsWith("*");
        const text = opt.trim().replace(/^[-*]\s*/, "");
        html += `<li style="margin:4px 0;padding:6px 12px;background:${isCorrect ? "#bbf7d0" : "#fff"};border-radius:6px" dir="auto">${renderInlineHtml(text)}${isCorrect ? " ✓" : ""}</li>`;
      }
      html += "</ul></div>";
    } else if (type === "audio") {
      const lines = blockContent
        .split("\n")
        .filter((l) => l.trim());
      html += `<div style="margin:16px 0;padding:16px;background:${BLOCK_COLORS.audio || "#e0e7ff"};border-radius:12px;border:1px solid #a5b4fc">`;
      html += `<p style="font-weight:bold;margin-bottom:8px">${BLOCK_LABELS.audio}</p>`;
      html += "<ul style=\"list-style:none;padding:0\">";
      for (const line of lines) {
        html += `<li style="margin:4px 0" dir="auto">${renderInlineHtml(line)}</li>`;
      }
      html += "</ul></div>";
    } else if (type === "dialogue") {
      const lines = blockContent
        .split("\n")
        .filter((l) => l.trim());
      html += `<div style="margin:16px 0;padding:16px;background:${BLOCK_COLORS.dialogue || "#f0fdf4"};border-radius:12px;border:1px solid #86efac">`;
      html += `<p style="font-weight:bold;margin-bottom:8px">${BLOCK_LABELS.dialogue}</p>`;
      for (const line of lines) {
        const colonIdx = line.indexOf(":");
        if (colonIdx > 0) {
          const speaker = line.slice(0, colonIdx).trim();
          const text = line.slice(colonIdx + 1).trim();
          html += `<p dir="auto" style="margin:6px 0"><strong>${escapeHtml(speaker)}:</strong> ${renderInlineHtml(text)}</p>`;
        } else {
          html += `<p dir="auto" style="margin:6px 0">${renderInlineHtml(line)}</p>`;
        }
      }
      html += "</div>";
    } else {
      const label = BLOCK_LABELS[type] || type;
      const bgColor = BLOCK_COLORS[type] || "#f3f4f6";
      html += `<div style="margin:16px 0;padding:16px;background:${bgColor};border-radius:12px;border:1px solid #d1d5db">`;
      html += `<p style="font-weight:bold;margin-bottom:8px">${label}</p>`;
      html += renderTextBlockHtml(blockContent);
      html += "</div>";
    }

    lastIndex = blockRegex.lastIndex;
  }

  if (lastIndex < contentAr.length) {
    const remaining = contentAr.slice(lastIndex).trim();
    if (remaining) html += renderTextBlockHtml(remaining);
  }

  return html;
}

export function buildArticlePageHtml(options: {
  title: string;
  description: string;
  contentHtml: string;
  categoryName?: string;
  categorySlug?: string;
  readingTime?: number;
  publishedAt?: string;
  slug: string;
}): string {
  const { title, description, contentHtml, categoryName, categorySlug, readingTime, publishedAt, slug } = options;
  const baseUrl = "https://arabwithenglish.com";

  let breadcrumb = `<nav style="margin-bottom:16px;font-size:0.9em;color:#6b7280">`;
  breadcrumb += `<a href="${baseUrl}/" style="color:#3b82f6;text-decoration:none">الرئيسية</a> / `;
  breadcrumb += `<a href="${baseUrl}/guide" style="color:#3b82f6;text-decoration:none">الدليل الشامل</a>`;
  if (categoryName && categorySlug) {
    breadcrumb += ` / <a href="${baseUrl}/guide/category/${escapeHtml(categorySlug)}" style="color:#3b82f6;text-decoration:none">${escapeHtml(categoryName)}</a>`;
  }
  breadcrumb += `</nav>`;

  let meta = "";
  if (readingTime) meta += `<span>${readingTime} دقيقة قراءة</span>`;
  if (publishedAt) {
    try {
      const dateStr = new Date(publishedAt).toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" });
      meta += `${meta ? " · " : ""}<time datetime="${escapeHtml(new Date(publishedAt).toISOString())}">${dateStr}</time>`;
    } catch {}
  }

  return `<div dir="rtl" lang="ar" style="max-width:800px;margin:0 auto;padding:24px;font-family:'Tajawal',sans-serif;line-height:1.8">
${breadcrumb}
<article>
<h1 style="font-size:1.8em;font-weight:bold;margin-bottom:8px">${escapeHtml(title)}</h1>
${meta ? `<p style="color:#6b7280;margin-bottom:16px">${meta}</p>` : ""}
<p style="font-size:1.1em;color:#4b5563;margin-bottom:24px">${escapeHtml(description)}</p>
${contentHtml}
</article>
<footer style="margin-top:32px;padding-top:16px;border-top:1px solid #e5e7eb;text-align:center;color:#9ca3af;font-size:0.85em">
<p>© عربي مع إنجليزي — <a href="${baseUrl}/guide" style="color:#3b82f6;text-decoration:none">تصفح المزيد من المقالات</a></p>
</footer>
</div>`;
}

export function buildCategoryPageHtml(options: {
  categoryName: string;
  categorySlug: string;
  description: string;
  articles: { titleAr: string; slug: string; excerptAr?: string | null }[];
}): string {
  const { categoryName, description, articles } = options;
  const baseUrl = "https://arabwithenglish.com";

  let articlesList = "";
  for (const article of articles) {
    articlesList += `<li style="margin:12px 0;padding:12px;background:#f9fafb;border-radius:8px">`;
    articlesList += `<a href="${baseUrl}/guide/${escapeHtml(article.slug)}" style="color:#1d4ed8;font-weight:bold;font-size:1.1em;text-decoration:none">${escapeHtml(article.titleAr)}</a>`;
    if (article.excerptAr) {
      articlesList += `<p style="margin:4px 0 0;color:#6b7280;font-size:0.95em">${escapeHtml(article.excerptAr)}</p>`;
    }
    articlesList += "</li>";
  }

  return `<div dir="rtl" lang="ar" style="max-width:800px;margin:0 auto;padding:24px;font-family:'Tajawal',sans-serif;line-height:1.8">
<nav style="margin-bottom:16px;font-size:0.9em;color:#6b7280">
<a href="${baseUrl}/" style="color:#3b82f6;text-decoration:none">الرئيسية</a> / 
<a href="${baseUrl}/guide" style="color:#3b82f6;text-decoration:none">الدليل الشامل</a> / 
<span>${escapeHtml(categoryName)}</span>
</nav>
<h1 style="font-size:1.8em;font-weight:bold;margin-bottom:8px">${escapeHtml(categoryName)}</h1>
<p style="font-size:1.1em;color:#4b5563;margin-bottom:24px">${escapeHtml(description)}</p>
<p style="color:#6b7280;margin-bottom:16px">${articles.length} مقال في هذا التصنيف</p>
<ul style="list-style:none;padding:0">${articlesList}</ul>
<footer style="margin-top:32px;padding-top:16px;border-top:1px solid #e5e7eb;text-align:center;color:#9ca3af;font-size:0.85em">
<p>© عربي مع إنجليزي — <a href="${baseUrl}/guide" style="color:#3b82f6;text-decoration:none">العودة للدليل الشامل</a></p>
</footer>
</div>`;
}

// ---------------------------------------------------------------------------
// Marketplace / catalog SEO body builders
// These mirror the article/guide builders above so crawlers get real, readable
// content for every public page (courses, services, ebooks, centers, trainers,
// and the category browse pages). Human visitors never see this — it is only
// injected into the #root placeholder for bot user-agents and is replaced by
// React on hydration.
// ---------------------------------------------------------------------------
const SEO_BASE_URL = "https://arabwithenglish.com";

function seoBreadcrumbNav(items: { label: string; href?: string }[]): string {
  const parts = items.map((it, i) => {
    const isLast = i === items.length - 1;
    if (isLast || !it.href) return `<span>${escapeHtml(it.label)}</span>`;
    return `<a href="${SEO_BASE_URL}${it.href}" style="color:#3b82f6;text-decoration:none">${escapeHtml(it.label)}</a>`;
  });
  return `<nav style="margin-bottom:16px;font-size:0.9em;color:#6b7280">${parts.join(" / ")}</nav>`;
}

function seoListItem(opts: { title: string; href: string; meta?: string; desc?: string | null }): string {
  let h = `<li style="margin:12px 0;padding:12px;background:#f9fafb;border-radius:8px">`;
  h += `<a href="${SEO_BASE_URL}${opts.href}" style="color:#1d4ed8;font-weight:bold;font-size:1.1em;text-decoration:none">${escapeHtml(opts.title)}</a>`;
  if (opts.meta) h += `<span style="color:#6b7280;margin-right:8px;font-size:0.9em">${escapeHtml(opts.meta)}</span>`;
  if (opts.desc) h += `<p style="margin:4px 0 0;color:#6b7280;font-size:0.95em">${escapeHtml(opts.desc)}</p>`;
  h += "</li>";
  return h;
}

function seoSection(heading: string, innerHtml: string): string {
  if (!innerHtml) return "";
  return `<h2 style="font-size:1.4em;font-weight:bold;margin:24px 0 12px">${escapeHtml(heading)}</h2>${innerHtml}`;
}

function seoParagraphs(text: string | null | undefined): string {
  if (!text) return "";
  return text
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p dir="auto" style="margin:8px 0;line-height:1.8;color:#374151">${escapeHtml(p)}</p>`)
    .join("");
}

function seoBulletList(items: (string | null | undefined)[]): string {
  const clean = items.filter((x): x is string => typeof x === "string" && x.trim().length > 0);
  if (clean.length === 0) return "";
  return `<ul style="margin:8px 0;padding-right:24px;list-style:disc">${clean
    .map((i) => `<li dir="auto" style="margin:4px 0">${escapeHtml(i)}</li>`)
    .join("")}</ul>`;
}

function seoUnorderedList(itemsHtml: string): string {
  return `<ul style="list-style:none;padding:0">${itemsHtml}</ul>`;
}

function seoPageShell(opts: {
  breadcrumb: string;
  title: string;
  intro?: string;
  body: string;
  footerHref?: string;
  footerLabel?: string;
}): string {
  const footerHref = opts.footerHref || "/";
  const footerLabel = opts.footerLabel || "الصفحة الرئيسية";
  return `<div dir="rtl" lang="ar" style="max-width:800px;margin:0 auto;padding:24px;font-family:'Tajawal',sans-serif;line-height:1.8">
${opts.breadcrumb}
<h1 style="font-size:1.8em;font-weight:bold;margin-bottom:8px">${escapeHtml(opts.title)}</h1>
${opts.intro ? `<p style="font-size:1.1em;color:#4b5563;margin-bottom:24px">${escapeHtml(opts.intro)}</p>` : ""}
${opts.body}
<footer style="margin-top:32px;padding-top:16px;border-top:1px solid #e5e7eb;text-align:center;color:#9ca3af;font-size:0.85em">
<p>© عربي مع إنجليزي — <a href="${SEO_BASE_URL}${footerHref}" style="color:#3b82f6;text-decoration:none">${escapeHtml(footerLabel)}</a></p>
</footer>
</div>`;
}

export function buildCoursePageHtml(opts: {
  nameAr: string;
  slug: string | null;
  descriptionAr?: string | null;
  overview?: string | null;
  level?: string | null;
  valueBreakdown?: string[] | null;
}): string {
  let body = "";
  if (opts.level) body += `<p style="color:#6b7280;margin-bottom:8px">المستوى: ${escapeHtml(opts.level)}</p>`;
  body += seoParagraphs(opts.descriptionAr);
  if (opts.overview) body += seoSection("نظرة عامة", seoParagraphs(opts.overview));
  if (opts.valueBreakdown && opts.valueBreakdown.length) body += seoSection("ماذا ستتعلم", seoBulletList(opts.valueBreakdown));
  return seoPageShell({
    breadcrumb: seoBreadcrumbNav([{ label: "الرئيسية", href: "/" }, { label: opts.nameAr }]),
    title: opts.nameAr,
    body,
  });
}

export function buildServicePageHtml(opts: {
  nameAr: string;
  descriptionAr?: string | null;
  shortDescriptionAr?: string | null;
  features?: string[] | null;
}): string {
  let body = seoParagraphs(opts.descriptionAr);
  if (opts.features && opts.features.length) body += seoSection("مميزات الخدمة", seoBulletList(opts.features));
  return seoPageShell({
    breadcrumb: seoBreadcrumbNav([
      { label: "الرئيسية", href: "/" },
      { label: "الخدمات", href: "/services" },
      { label: opts.nameAr },
    ]),
    title: opts.nameAr,
    intro: opts.shortDescriptionAr || undefined,
    body,
    footerHref: "/services",
    footerLabel: "تصفح جميع الخدمات",
  });
}

export function buildEbookPageHtml(opts: {
  titleAr: string;
  descriptionAr?: string | null;
  shortDescriptionAr?: string | null;
  features?: string[] | null;
  pageCount?: string | null;
}): string {
  let body = "";
  if (opts.pageCount) body += `<p style="color:#6b7280;margin-bottom:8px">${escapeHtml(opts.pageCount)} صفحة</p>`;
  body += seoParagraphs(opts.descriptionAr);
  if (opts.features && opts.features.length) body += seoSection("المحتويات", seoBulletList(opts.features));
  return seoPageShell({
    breadcrumb: seoBreadcrumbNav([{ label: "الرئيسية", href: "/" }, { label: opts.titleAr }]),
    title: opts.titleAr,
    intro: opts.shortDescriptionAr || undefined,
    body,
  });
}

export function buildCentersListPageHtml(centers: {
  nameAr: string;
  slug: string | null;
  city?: string | null;
  tagline?: string | null;
  descriptionAr?: string | null;
  courseCount?: number;
  trainerCount?: number;
}[]): string {
  const items = centers
    .filter((c) => c.slug)
    .map((c) => {
      const metaParts: string[] = [];
      if (c.city) metaParts.push(c.city);
      if (typeof c.courseCount === "number") metaParts.push(`${c.courseCount} دورة`);
      if (typeof c.trainerCount === "number") metaParts.push(`${c.trainerCount} مدرب`);
      return seoListItem({
        title: c.nameAr,
        href: `/centers/${c.slug}`,
        meta: metaParts.join(" · ") || undefined,
        desc: c.tagline || c.descriptionAr?.substring(0, 140) || null,
      });
    })
    .join("");
  return seoPageShell({
    breadcrumb: seoBreadcrumbNav([{ label: "الرئيسية", href: "/" }, { label: "المراكز التعليمية" }]),
    title: "المراكز التعليمية",
    intro:
      "استكشف مراكز تعليم اللغة الإنجليزية المعتمدة على منصة عربي مع إنجليزي — قارن الدورات والمدربين والأسعار واختر ما يناسبك.",
    body: `<p style="color:#6b7280;margin-bottom:16px">${centers.length} مركز</p>${seoUnorderedList(items)}`,
  });
}

export function buildCenterProfilePageHtml(opts: {
  nameAr: string;
  slug: string | null;
  tagline?: string | null;
  descriptionAr?: string | null;
  city?: string | null;
  country?: string | null;
  specialties?: string[] | null;
  courses: { nameAr: string; slug?: string | null; descriptionAr?: string | null }[];
  trainers: { name: string; slug?: string | null; bio?: string | null }[];
}): string {
  const locationLine = [opts.city, opts.country].filter(Boolean).join("، ");
  let body = "";
  if (locationLine) body += `<p style="color:#6b7280;margin-bottom:8px">${escapeHtml(locationLine)}</p>`;
  body += seoParagraphs(opts.descriptionAr);
  if (opts.specialties && opts.specialties.length) body += seoSection("التخصصات", seoBulletList(opts.specialties));
  if (opts.courses.length) {
    const items = opts.courses
      .map((c) =>
        seoListItem({
          title: c.nameAr,
          href: c.slug ? `/courses/${c.slug}` : `/centers/${opts.slug}`,
          desc: c.descriptionAr?.substring(0, 140) || null,
        }),
      )
      .join("");
    body += seoSection("الدورات المتاحة", seoUnorderedList(items));
  }
  if (opts.trainers.length) {
    const items = opts.trainers
      .map((t) =>
        seoListItem({
          title: t.name,
          href: t.slug ? `/trainers/${t.slug}` : `/centers/${opts.slug}`,
          desc: t.bio?.substring(0, 140) || null,
        }),
      )
      .join("");
    body += seoSection("المدربون", seoUnorderedList(items));
  }
  return seoPageShell({
    breadcrumb: seoBreadcrumbNav([
      { label: "الرئيسية", href: "/" },
      { label: "المراكز التعليمية", href: "/centers" },
      { label: opts.nameAr },
    ]),
    title: opts.nameAr,
    intro: opts.tagline || undefined,
    body,
    footerHref: "/centers",
    footerLabel: "تصفح جميع المراكز",
  });
}

export function buildTrainerProfilePageHtml(opts: {
  name: string;
  slug: string | null;
  headline?: string | null;
  bio?: string | null;
  city?: string | null;
  country?: string | null;
  specializations?: string[] | null;
  certifications?: string[] | null;
  offerings: { title: string; price: number; durationMinutes?: number | null }[];
}): string {
  const locationLine = [opts.city, opts.country].filter(Boolean).join("، ");
  let body = "";
  if (locationLine) body += `<p style="color:#6b7280;margin-bottom:8px">${escapeHtml(locationLine)}</p>`;
  body += seoParagraphs(opts.bio);
  if (opts.specializations && opts.specializations.length)
    body += seoSection("التخصصات", seoBulletList(opts.specializations));
  if (opts.offerings.length) {
    const items = opts.offerings
      .map((o) => {
        const parts: string[] = [`$${o.price}`];
        if (o.durationMinutes) parts.push(`${o.durationMinutes} دقيقة`);
        return `<li style="margin:8px 0;padding:12px;background:#f9fafb;border-radius:8px"><strong>${escapeHtml(o.title)}</strong> <span style="color:#6b7280;font-size:0.9em">${escapeHtml(parts.join(" · "))}</span></li>`;
      })
      .join("");
    body += seoSection("الجلسات والأسعار", seoUnorderedList(items));
  }
  if (opts.certifications && opts.certifications.length)
    body += seoSection("الشهادات", seoBulletList(opts.certifications));
  return seoPageShell({
    breadcrumb: seoBreadcrumbNav([
      { label: "الرئيسية", href: "/" },
      { label: "التصنيفات", href: "/categories" },
      { label: opts.name },
    ]),
    title: opts.name,
    intro: opts.headline || undefined,
    body,
    footerHref: "/categories",
    footerLabel: "تصفح المدربين حسب التخصص",
  });
}

export function buildCategoriesListPageHtml(categories: {
  key: string;
  labelAr: string;
  descriptionAr?: string | null;
  trainerCount?: number;
  centerCount?: number;
}[]): string {
  const items = categories
    .map((c) => {
      const metaParts: string[] = [];
      if (typeof c.trainerCount === "number" && c.trainerCount > 0) metaParts.push(`${c.trainerCount} مدرب`);
      if (typeof c.centerCount === "number" && c.centerCount > 0) metaParts.push(`${c.centerCount} مركز`);
      return seoListItem({
        title: c.labelAr,
        href: `/categories/${c.key}`,
        meta: metaParts.join(" · ") || undefined,
        desc: c.descriptionAr || null,
      });
    })
    .join("");
  return seoPageShell({
    breadcrumb: seoBreadcrumbNav([{ label: "الرئيسية", href: "/" }, { label: "تصنيفات التعلم" }]),
    title: "تصنيفات تعلم الإنجليزية",
    intro:
      "اختر مجال تعلّم اللغة الإنجليزية المناسب لك — محادثة، آيلتس، توفل، إنجليزي الأعمال، التأسيس والمزيد — وتصفح المدربين والمراكز المتخصصين.",
    body: seoUnorderedList(items),
  });
}

export function buildCategoryOverviewPageHtml(opts: {
  categoryKey: string;
  labelAr: string;
  descriptionAr?: string | null;
  trainers: { name: string; slug?: string | null; headline?: string | null }[];
  centers: { nameAr: string; slug?: string | null; tagline?: string | null }[];
}): string {
  let body = "";
  const linkableTrainers = opts.trainers.filter((t) => t.slug);
  const linkableCenters = opts.centers.filter((c) => c.slug);
  if (linkableTrainers.length) {
    const items = linkableTrainers
      .map((t) => seoListItem({ title: t.name, href: `/trainers/${t.slug}`, desc: t.headline || null }))
      .join("");
    body += seoSection(
      `المدربون (${linkableTrainers.length})`,
      `${seoUnorderedList(items)}<p style="margin:8px 0"><a href="${SEO_BASE_URL}/categories/${opts.categoryKey}/trainers" style="color:#3b82f6;text-decoration:none">عرض جميع مدربي ${escapeHtml(opts.labelAr)}</a></p>`,
    );
  }
  if (linkableCenters.length) {
    const items = linkableCenters
      .map((c) => seoListItem({ title: c.nameAr, href: `/centers/${c.slug}`, desc: c.tagline || null }))
      .join("");
    body += seoSection(
      `المراكز (${linkableCenters.length})`,
      `${seoUnorderedList(items)}<p style="margin:8px 0"><a href="${SEO_BASE_URL}/categories/${opts.categoryKey}/centers" style="color:#3b82f6;text-decoration:none">عرض جميع مراكز ${escapeHtml(opts.labelAr)}</a></p>`,
    );
  }
  return seoPageShell({
    breadcrumb: seoBreadcrumbNav([
      { label: "الرئيسية", href: "/" },
      { label: "التصنيفات", href: "/categories" },
      { label: opts.labelAr },
    ]),
    title: opts.labelAr,
    intro: opts.descriptionAr || undefined,
    body,
    footerHref: "/categories",
    footerLabel: "تصفح جميع التصنيفات",
  });
}

export function buildCategoryTrainersPageHtml(opts: {
  categoryKey: string;
  labelAr: string;
  trainers: { name: string; slug?: string | null; headline?: string | null; city?: string | null }[];
}): string {
  const items = opts.trainers
    .filter((t) => t.slug)
    .map((t) => seoListItem({ title: t.name, href: `/trainers/${t.slug}`, meta: t.city || undefined, desc: t.headline || null }))
    .join("");
  return seoPageShell({
    breadcrumb: seoBreadcrumbNav([
      { label: "الرئيسية", href: "/" },
      { label: "التصنيفات", href: "/categories" },
      { label: opts.labelAr, href: `/categories/${opts.categoryKey}` },
      { label: "المدربون" },
    ]),
    title: `مدربو ${opts.labelAr}`,
    intro: `مدربون متخصصون في ${opts.labelAr} على منصة عربي مع إنجليزي — احجز جلستك الأولى.`,
    body: seoUnorderedList(items),
    footerHref: `/categories/${opts.categoryKey}`,
    footerLabel: `العودة إلى ${opts.labelAr}`,
  });
}

export function buildCategoryCentersPageHtml(opts: {
  categoryKey: string;
  labelAr: string;
  centers: { nameAr: string; slug?: string | null; tagline?: string | null; city?: string | null }[];
}): string {
  const items = opts.centers
    .filter((c) => c.slug)
    .map((c) => seoListItem({ title: c.nameAr, href: `/centers/${c.slug}`, meta: c.city || undefined, desc: c.tagline || null }))
    .join("");
  return seoPageShell({
    breadcrumb: seoBreadcrumbNav([
      { label: "الرئيسية", href: "/" },
      { label: "التصنيفات", href: "/categories" },
      { label: opts.labelAr, href: `/categories/${opts.categoryKey}` },
      { label: "المراكز" },
    ]),
    title: `مراكز ${opts.labelAr}`,
    intro: `مراكز تعليمية متخصصة في ${opts.labelAr} على منصة عربي مع إنجليزي.`,
    body: seoUnorderedList(items),
    footerHref: `/categories/${opts.categoryKey}`,
    footerLabel: `العودة إلى ${opts.labelAr}`,
  });
}

export function buildGuidePageHtml(categories: {
  nameAr: string;
  slug: string;
  descriptionAr?: string | null;
  articleCount: number;
}[]): string {
  const baseUrl = "https://arabwithenglish.com";

  let categoriesList = "";
  for (const cat of categories) {
    categoriesList += `<li style="margin:12px 0;padding:16px;background:#f9fafb;border-radius:8px">`;
    categoriesList += `<a href="${baseUrl}/guide/category/${escapeHtml(cat.slug)}" style="color:#1d4ed8;font-weight:bold;font-size:1.1em;text-decoration:none">${escapeHtml(cat.nameAr)}</a>`;
    categoriesList += `<span style="color:#6b7280;margin-right:8px">(${cat.articleCount} مقال)</span>`;
    if (cat.descriptionAr) {
      categoriesList += `<p style="margin:4px 0 0;color:#6b7280;font-size:0.95em">${escapeHtml(cat.descriptionAr)}</p>`;
    }
    categoriesList += "</li>";
  }

  return `<div dir="rtl" lang="ar" style="max-width:800px;margin:0 auto;padding:24px;font-family:'Tajawal',sans-serif;line-height:1.8">
<nav style="margin-bottom:16px;font-size:0.9em;color:#6b7280">
<a href="${baseUrl}/" style="color:#3b82f6;text-decoration:none">الرئيسية</a> / 
<span>الدليل الشامل</span>
</nav>
<h1 style="font-size:1.8em;font-weight:bold;margin-bottom:8px">الدليل الشامل لتعلم الإنجليزية</h1>
<p style="font-size:1.1em;color:#4b5563;margin-bottom:24px">مقالات ودروس شاملة لتعلم اللغة الإنجليزية من الصفر حتى الاحتراف — مع أمثلة عملية وتمارين تفاعلية</p>
<h2 style="font-size:1.4em;font-weight:bold;margin-bottom:12px">التصنيفات</h2>
<ul style="list-style:none;padding:0">${categoriesList}</ul>
<footer style="margin-top:32px;padding-top:16px;border-top:1px solid #e5e7eb;text-align:center;color:#9ca3af;font-size:0.85em">
<p>© عربي مع إنجليزي — <a href="${baseUrl}/" style="color:#3b82f6;text-decoration:none">الصفحة الرئيسية</a></p>
</footer>
</div>`;
}
