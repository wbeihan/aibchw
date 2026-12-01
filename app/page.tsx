import { briefItems, newsItems, type NewsCategory } from "@/data/news";

const categories: (NewsCategory | "全部")[] = ["全部", "要闻", "科技", "生态", "文化"];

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

export default function Home() {
  const featured = newsItems.find((item) => item.featured) ?? newsItems[0];
  const rest = newsItems.filter((item) => item.id !== featured.id);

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
          <span>静态快照 · 12 月 1 日</span>
        </div>
      </header>

      <nav className="categories" aria-label="新闻分类">
        {categories.map((category, index) => (
          <span key={category} className={index === 0 ? "chip chip-active" : "chip"}>
            {category}
          </span>
        ))}
      </nav>

      <main className="layout">
        <section className="main-column" aria-label="新闻列表">
          <article className="featured-card">
            <div className="featured-body">
              <span className="tag tag-featured">今日焦点</span>
              <h2>{featured.title}</h2>
              <p>{featured.summary}</p>
              <div className="meta">
                <span>{featured.category}</span>
                <span>{featured.source}</span>
                <span>{featured.time}</span>
              </div>
            </div>
            <div className="featured-art" aria-hidden="true">
              <CanaryMark />
              <span>01</span>
            </div>
          </article>

          <div className="section-heading">
            <h2>最新动态</h2>
            <span>共 {rest.length} 条</span>
          </div>

          <div className="card-grid">
            {rest.map((item) => (
              <article key={item.id} className="news-card">
                <div className="card-top">
                  <span className="tag">{item.category}</span>
                  <span className="card-time">{item.time}</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.summary}</p>
                <div className="card-source">{item.source}</div>
              </article>
            ))}
          </div>
        </section>

        <aside className="side-column" aria-label="快讯">
          <div className="side-card brief-card">
            <div className="side-heading">
              <h2>快讯</h2>
              <span>实时摘录</span>
            </div>
            <ul className="brief-list">
              {briefItems.map((item) => (
                <li key={item.id}>
                  <time>{item.time}</time>
                  <p>{item.text}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="side-card note-card">
            <div className="side-heading">
              <h2>看板说明</h2>
            </div>
            <p>本页为静态导出框架，内容由本地示例数据驱动，可在后续任务中接入真实数据源。</p>
            <div className="note-footer">
              <span>金丝雀新闻看板</span>
              <span>框架版</span>
            </div>
          </div>
        </aside>
      </main>

      <footer className="footer">
        <span>© 2026 金丝雀新闻看板</span>
        <span>由 Next.js 静态导出生成</span>
      </footer>
    </div>
  );
}
