"use client";

import { useEffect, useMemo, useState } from "react";
import { sections, type BriefItem, type FeedItem } from "@/data/news";

const PROXY_BASE = "http://127.0.0.1:5400";
const SUMMARY_LENGTH = 160;
const MAX_ITEMS = 12;
const BRIEF_PREVIEW = 8;

interface FeedCache {
  items: FeedItem[];
  loadedAt: number;
}

const feedCache = new Map<string, FeedCache>();
let briefCache: BriefItem[] | null = null;

function CanaryMark() {
  return (
    <svg className="canary-mark" viewBox="0 0 72 64" role="img" aria-label="金丝雀">
      <ellipse cx="40" cy="38" rx="21" ry="18" fill="#f4c730" />
      <path d="M30 26 C40 20 54 24 58 38 C48 44 36 42 30 26 Z" fill="#e0a900" opacity="0.85" />
      <circle cx="22" cy="25" r="12" fill="#ffd85c" />
      <circle cx="19" cy="23" r="2.2" fill="#2b2a26" />
      <path d="M11 25 L2 29 L11 32 Z" fill="#ef8f3c" />
      <path d="M58 32 L70 26 L66 38 L70 46 L56 42 Z" fill="#e0a900" />
      <path d="M34 54 L32 61 M43 54 L45 61" stroke="#c98a00" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

function nodeText(node: Element | undefined | null): string {
  return node?.textContent?.trim() ?? "";
}

function findEncoded(node: Element): string {
  const namespaced = node.getElementsByTagNameNS(
    "http://purl.org/rss/1.0/modules/content/",
    "encoded",
  )[0];
  if (namespaced) return nodeText(namespaced);
  return nodeText(node.getElementsByTagName("content:encoded")[0]);
}

function htmlToText(html: string): string {
  if (!html) return "";
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("script, style, figure").forEach((el) => el.remove());
  return (doc.body.textContent ?? "").replace(/\s+/g, " ").trim();
}

function parseFeed(xml: string, section: string): FeedItem[] {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  const nodes = Array.from(doc.getElementsByTagName("item"));
  return nodes.map((node, index) => {
    const title = htmlToText(nodeText(node.getElementsByTagName("title")[0]));
    const link = nodeText(node.getElementsByTagName("link")[0]);
    const pubDate = nodeText(node.getElementsByTagName("pubDate")[0]);
    const summary = htmlToText(nodeText(node.getElementsByTagName("description")[0]));
    const full = htmlToText(findEncoded(node));
    return {
      id: `${section}-${index}-${link}`,
      title,
      link,
      pubDate,
      summary: summary || full.slice(0, SUMMARY_LENGTH),
      full: full || summary,
    };
  });
}

function parseCanary(text: string): BriefItem[] {
  const signature = text.indexOf("-----BEGIN PGP SIGNATURE-----");
  const beforeSignature = signature < 0 ? text : text.slice(0, signature);
  const marker = "here are the current headlines:";
  const start = beforeSignature.indexOf(marker);
  const source = start < 0 ? beforeSignature : beforeSignature.slice(start + marker.length);

  return source
    .split(/\n\s*\n/)
    .map((block, index) => {
      const lines = block
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);
      if (lines.length < 2) return null;
      return {
        id: `brief-${index}`,
        title: lines[0],
        summary: lines.slice(1).join(" "),
      };
    })
    .filter((item): item is BriefItem => item !== null);
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function NewsCard({
  item,
  expanded,
  onToggle,
}: {
  item: FeedItem;
  expanded: boolean;
  onToggle: () => void;
}) {
  const hasMore = item.full.length > item.summary.length;
  return (
    <article className="news-card">
      <div className="card-top">
        <span className="tag">全文</span>
        <span className="card-time">{formatDate(item.pubDate)}</span>
      </div>
      <h3>
        <a href={item.link} target="_blank" rel="noreferrer">
          {item.title}
        </a>
      </h3>
      <p>{expanded && hasMore ? item.full : item.summary}</p>
      {hasMore && (
        <button type="button" className="expand-button" onClick={onToggle}>
          {expanded ? "收起全文" : "展开全文"}
        </button>
      )}
      <div className="card-source">BBC · 经本地代理读取</div>
    </article>
  );
}

export default function Home() {
  const [activeKey, setActiveKey] = useState(sections[0].key);
  const [items, setItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [briefs, setBriefs] = useState<BriefItem[]>([]);
  const [briefLoading, setBriefLoading] = useState(false);
  const [briefExpanded, setBriefExpanded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const cached = feedCache.get(activeKey);
    if (cached) {
      setItems(cached.items);
      setError("");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    setItems([]);

    fetch(`${PROXY_BASE}/feed/${activeKey}.xml`)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.text();
      })
      .then((xml) => {
        const parsed = parseFeed(xml, activeKey);
        if (cancelled) return;
        feedCache.set(activeKey, { items: parsed, loadedAt: Date.now() });
        setItems(parsed);
      })
      .catch((reason: unknown) => {
        if (cancelled) return;
        const message = reason instanceof Error ? reason.message : String(reason);
        setError(`读取失败（${message}）。请先运行对应平台的启动脚本，再刷新页面。`);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeKey]);

  useEffect(() => {
    let cancelled = false;
    if (briefCache) {
      setBriefs(briefCache);
      return;
    }

    setBriefLoading(true);
    fetch(`${PROXY_BASE}/feed/canary.txt`)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.text();
      })
      .then((text) => {
        const parsed = parseCanary(text);
        if (cancelled) return;
        briefCache = parsed;
        setBriefs(parsed);
      })
      .catch(() => {
        if (!cancelled) setBriefs([]);
      })
      .finally(() => {
        if (!cancelled) setBriefLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const activeLabel = useMemo(
    () => sections.find((section) => section.key === activeKey)?.label ?? "",
    [activeKey],
  );

  const toggle = (id: string) => {
    setExpanded((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const featured = items[0];
  const rest = items.slice(1, MAX_ITEMS);
  const visibleBriefs = briefExpanded ? briefs : briefs.slice(0, BRIEF_PREVIEW);

  return (
    <div className="page">
      <header className="topbar">
        <div className="brand">
          <CanaryMark />
          <div>
            <p className="eyebrow">CANARY DAILY · 每日简报</p>
            <h1>金丝雀新闻看板</h1>
            <p className="subtitle">把值得知道的事，收拢在一处</p>
          </div>
        </div>
        <div className="topbar-meta">
          <span className="status-dot" aria-hidden="true" />
          <span>本地代理 · 全文 RSS</span>
        </div>
      </header>

      <nav className="tabs" aria-label="新闻板块">
        {sections.map((section) => (
          <button
            key={section.key}
            type="button"
            className={section.key === activeKey ? "tab tab-active" : "tab"}
            aria-current={section.key === activeKey ? "page" : undefined}
            onClick={() => {
              setExpanded(new Set());
              setActiveKey(section.key);
            }}
          >
            {section.label}
          </button>
        ))}
      </nav>

      <main className="layout">
        <section className="main-column" aria-label="新闻列表">
          {loading && <div className="notice">正在读取「{activeLabel}」...</div>}
          {error && <div className="notice notice-error">{error}</div>}

          {featured && !loading && (
            <article className="featured-card">
              <div className="featured-body">
                <span className="tag tag-featured">今日焦点</span>
                <h2>
                  <a href={featured.link} target="_blank" rel="noreferrer">
                    {featured.title}
                  </a>
                </h2>
                <p>{featured.summary}</p>
                <div className="meta">
                  <span>{activeLabel}</span>
                  <span>{formatDate(featured.pubDate)}</span>
                  {featured.full.length > featured.summary.length && (
                    <button type="button" className="inline-link" onClick={() => toggle(featured.id)}>
                      {expanded.has(featured.id) ? "收起全文" : "展开全文"}
                    </button>
                  )}
                </div>
                {expanded.has(featured.id) && <div className="full-text">{featured.full}</div>}
              </div>
              <div className="featured-art" aria-hidden="true">
                <CanaryMark />
                <span>01</span>
              </div>
            </article>
          )}

          <div className="section-heading">
            <h2>最新动态</h2>
            <span>{loading ? "读取中" : `共 ${items.length} 条`}</span>
          </div>

          <div className="card-grid">
            {rest.map((item) => (
              <NewsCard
                key={item.id}
                item={item}
                expanded={expanded.has(item.id)}
                onToggle={() => toggle(item.id)}
              />
            ))}
          </div>
        </section>

        <aside className="side-column" aria-label="快讯">
          <div className="side-card brief-card">
            <div className="side-heading">
              <h2>快讯</h2>
              <span>BBC 摘要 · canary</span>
            </div>
            {briefLoading && <p className="brief-loading">正在读取快讯...</p>}
            {!briefLoading && briefs.length === 0 && (
              <p className="brief-loading">快讯暂不可用，请检查本地代理。</p>
            )}
            <ul className="brief-list">
              {visibleBriefs.map((item) => (
                <li key={item.id}>
                  <div className="brief-item">
                    <strong>{item.title}</strong>
                    <p>{item.summary}</p>
                  </div>
                </li>
              ))}
            </ul>
            {briefs.length > BRIEF_PREVIEW && (
              <button
                type="button"
                className="expand-button"
                onClick={() => setBriefExpanded((value) => !value)}
              >
                {briefExpanded ? "收起" : `展开全部 ${briefs.length} 条`}
              </button>
            )}
          </div>

          <div className="side-card note-card">
            <div className="side-heading">
              <h2>看板说明</h2>
            </div>
            <p>打开本页前请先运行同目录下的启动脚本，本地代理会把全文 RSS 与快讯文本转成浏览器可读取的响应，并缓存 24 小时。</p>
            <div className="note-footer">
              <span>金丝雀新闻看板</span>
              <span>全文版</span>
            </div>
          </div>
        </aside>
      </main>

      <footer className="footer">
        <div className="footer-brand">
          <svg className="canary-mark" viewBox="0 0 72 64" role="img" aria-label="金丝雀">
            <ellipse cx="40" cy="38" rx="21" ry="18" fill="#f4c730" />
            <path d="M30 26 C40 20 54 24 58 38 C48 44 36 42 30 26 Z" fill="#e0a900" opacity="0.85" />
            <circle cx="22" cy="25" r="12" fill="#ffd85c" />
            <circle cx="19" cy="23" r="2.2" fill="#2b2a26" />
            <path d="M11 25 L2 29 L11 32 Z" fill="#ef8f3c" />
            <path d="M58 32 L70 26 L66 38 L70 46 L56 42 Z" fill="#e0a900" />
            <path d="M34 54 L32 61 M43 54 L45 61" stroke="#c98a00" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <div>
            <strong>金丝雀新闻看板</strong>
            <p>把值得知道的事，收拢在一处。</p>
          </div>
        </div>
        <div className="footer-column">
          <h3>数据源</h3>
          <p>BBC 全文 RSS · quanwenrss 镜像</p>
          <p>VeraCrypt canary 内嵌 BBC 摘要 · amcrypto.jp</p>
        </div>
        <div className="footer-column">
          <h3>版权声明</h3>
          <p>新闻内容版权归 BBC 及原作者所有。</p>
          <p>页面设计与聚合展示 © 2026 金丝雀新闻看板。</p>
        </div>
        <div className="footer-bottom">
          <span>由 Next.js 静态导出生成 · 全前端</span>
          <span>本地代理缓存 24 小时</span>
        </div>
      </footer>
    </div>
  );
}
