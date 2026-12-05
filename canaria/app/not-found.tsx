export default function NotFound() {
  return (
    <div className="notfound-page">
      <div className="notfound-card">
        <div className="notfound-mark">
          <svg className="canary-mark" viewBox="0 0 72 64" role="img" aria-label="金丝雀">
            <ellipse cx="40" cy="38" rx="21" ry="18" fill="#f4c730" />
            <path d="M30 26 C40 20 54 24 58 38 C48 44 36 42 30 26 Z" fill="#e0a900" opacity="0.85" />
            <circle cx="22" cy="25" r="12" fill="#ffd85c" />
            <circle cx="19" cy="23" r="2.2" fill="#2b2a26" />
            <path d="M11 25 L2 29 L11 32 Z" fill="#ef8f3c" />
            <path d="M58 32 L70 26 L66 38 L70 46 L56 42 Z" fill="#e0a900" />
            <path d="M34 54 L32 61 M43 54 L45 61" stroke="#c98a00" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </div>
        <p className="notfound-code">404</p>
        <h1>这只金丝雀飞走了</h1>
        <p className="notfound-desc">你要找的页面没有落在巢里。回到首页，新闻还在。</p>
        <a className="notfound-link" href="./index.html">返回首页</a>
      </div>
    </div>
  );
}
