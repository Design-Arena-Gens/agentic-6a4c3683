import fs from "node:fs";
import path from "node:path";
import { XMLParser } from "fast-xml-parser";
import * as cheerio from "cheerio";

const BASE = "https://finbridge.uz";
const OUT_DIR = path.join(process.cwd(), "content");

function sleep(ms) {
  return new Promise((res) => setTimeout(res, ms));
}

async function fetchText(url) {
  const res = await fetch(url, {
    headers: {
      "user-agent":
        "Mozilla/5.0 (compatible; FinbridgeRedesignBot/1.0; +https://agentic-6a4c3683.vercel.app)"
    }
  });
  if (!res.ok) throw new Error(`Failed ${res.status} ${url}`);
  return await res.text();
}

function normalizePath(url) {
  try {
    const u = new URL(url);
    return u.pathname || "/";
  } catch {
    return "/";
  }
}

function detectLocale($) {
  const lang = $("html").attr("lang")?.toLowerCase() || "";
  if (lang.startsWith("ru")) return "ru";
  if (lang.startsWith("uz")) return "uz";
  if (lang.startsWith("en")) return "en";
  // fallback by simple heuristics in text
  const bodyText = $("body").text().slice(0, 500).toLowerCase();
  if (/[\u0400-\u04FF]/.test(bodyText)) return "ru"; // Cyrillic chars
  return "uz";
}

function extractPage(url, html) {
  const $ = cheerio.load(html);
  const title =
    $('meta[property="og:title"]').attr("content") ||
    $("h1").first().text().trim() ||
    $("title").text().trim() ||
    "Finbridge";
  const description =
    $('meta[name="description"]').attr("content") ||
    $('meta[property="og:description"]').attr("content") ||
    $("p").first().text().trim() ||
    "";

  const sections = [];
  const visited = new Set();

  // Prefer structured sections if available
  $("main section, section").each((_, el) => {
    const heading =
      $(el).find("h1,h2,h3").first().text().trim() || undefined;
    const paragraphs = $(el)
      .find("p")
      .map((_, p) => $(p).text().trim())
      .get()
      .filter(Boolean);
    const listItems = $(el)
      .find("li")
      .map((_, li) => $(li).text().trim())
      .get()
      .filter(Boolean);
    const key = (heading || paragraphs.join(" ").slice(0, 40)) + "|" + listItems.length;
    if (!heading && paragraphs.length === 0 && listItems.length === 0) return;
    if (visited.has(key)) return;
    visited.add(key);
    sections.push({ heading, paragraphs, listItems });
  });

  // Fallback: gather top-level typography
  if (sections.length === 0) {
    const paras = $("p")
      .map((_, p) => $(p).text().trim())
      .get()
      .filter(Boolean);
    if (paras.length) {
      sections.push({ heading: undefined, paragraphs: paras.slice(0, 6), listItems: [] });
    }
  }

  return { title, description, sections, sourceUrl: url, updatedAt: new Date().toISOString() };
}

async function getSitemapUrls() {
  try {
    const xml = await fetchText(`${BASE}/sitemap.xml`);
    const parser = new XMLParser({ ignoreAttributes: false });
    const parsed = parser.parse(xml);
    const urls = [];
    if (parsed.urlset?.url) {
      for (const u of parsed.urlset.url) {
        if (typeof u.loc === "string") urls.push(u.loc);
        else if (u.loc?.["#text"]) urls.push(u.loc["#text"]);
      }
    }
    // Include home if missing
    if (!urls.find((u) => normalizePath(u) === "/")) urls.push(BASE + "/");
    return Array.from(new Set(urls));
  } catch {
    // Fallback: shallow crawl from homepage
    const home = await fetchText(BASE);
    const $ = cheerio.load(home);
    const urls = new Set([BASE + "/"]);
    $("a[href]").each((_, a) => {
      const href = ($(a).attr("href") || "").trim();
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      try {
        const u = new URL(href, BASE);
        if (u.hostname === new URL(BASE).hostname) {
          urls.add(u.toString());
        }
      } catch {}
    });
    return Array.from(urls);
  }
}

async function main() {
  const urls = await getSitemapUrls();
  const perLocale = {
    uz: { pages: {}, nav: [] },
    ru: { pages: {}, nav: [] },
    en: { pages: {}, nav: [] }
  };

  // Fetch pages sequentially to be polite
  for (const url of urls) {
    try {
      const html = await fetchText(url);
      const page = extractPage(url, html);
      const $ = cheerio.load(html);
      const loc = detectLocale($);
      let pathname = normalizePath(url);
      // strip locale prefix in path if present (/ru/about -> /about)
      pathname = pathname.replace(/^\/(ru|uz|en)(\/|$)/, "/");
      if (!pathname) pathname = "/";
      if (!pathname.startsWith("/")) pathname = "/" + pathname;
      if (pathname.endsWith("/") && pathname.length > 1) pathname = pathname.slice(0, -1);

      perLocale[loc].pages[pathname] = page;
      // Track nav candidates from visible links in header/footer
      $("a[href]").each((_, a) => {
        const label = $(a).text().trim();
        const href = ($(a).attr("href") || "").trim();
        if (!label || label.length > 40) return;
        try {
          const u = new URL(href, BASE);
          const p = normalizePath(u.toString()).replace(/^\/(ru|uz|en)(\/|$)/, "/");
          if (u.hostname === new URL(BASE).hostname) {
            perLocale[loc].nav.push({ path: p, label });
          }
        } catch {}
      });
      await sleep(150);
    } catch (e) {
      console.warn("Skip", url, String(e));
    }
  }

  // Deduplicate nav and ensure homepage present
  for (const loc of ["uz", "ru", "en"]) {
    const nav = [];
    const seen = new Set();
    for (const n of perLocale[loc].nav) {
      const key = `${n.path}|${n.label.toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      nav.push(n);
    }
    // If nav empty, use pages titles
    if (nav.length === 0) {
      for (const [p, v] of Object.entries(perLocale[loc].pages)) {
        nav.push({ path: p, label: v.title });
      }
    }
    // Ensure home first
    perLocale[loc].nav = [{ path: "/", label: nav.find((n) => n.path === "/")?.label || "Home" }, ...nav.filter((n) => n.path !== "/")];
  }

  // Fallbacks: copy from RU to EN if missing, copy from RU to UZ or vice versa
  for (const pathKey of new Set([
    ...Object.keys(perLocale.uz.pages),
    ...Object.keys(perLocale.ru.pages),
    ...Object.keys(perLocale.en.pages)
  ])) {
    if (!perLocale.en.pages[pathKey] && perLocale.ru.pages[pathKey]) {
      perLocale.en.pages[pathKey] = perLocale.ru.pages[pathKey];
    }
    if (!perLocale.uz.pages[pathKey] && perLocale.ru.pages[pathKey]) {
      perLocale.uz.pages[pathKey] = perLocale.ru.pages[pathKey];
    }
    if (!perLocale.ru.pages[pathKey] && perLocale.uz.pages[pathKey]) {
      perLocale.ru.pages[pathKey] = perLocale.uz.pages[pathKey];
    }
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, "data.uz.json"), JSON.stringify(perLocale.uz, null, 2), "utf8");
  fs.writeFileSync(path.join(OUT_DIR, "data.ru.json"), JSON.stringify(perLocale.ru, null, 2), "utf8");
  fs.writeFileSync(path.join(OUT_DIR, "data.en.json"), JSON.stringify(perLocale.en, null, 2), "utf8");
  console.log("Scraped pages:",
    Object.keys(perLocale.uz.pages).length,
    Object.keys(perLocale.ru.pages).length,
    Object.keys(perLocale.en.pages).length
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

