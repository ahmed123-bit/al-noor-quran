export default function Navbar({
  searchQuery,
  onSearchChange,
  lang,
  onToggleLang,
  onResetView,
}) {
  return (
    <header className="glass-panel navbar">
      <button type="button" className="brand-btn" onClick={onResetView}>
        <span className="brand-badge">☪</span>
        <span className="brand-text">
          <strong>Al-Noor Quran</strong>
          <small>نور القرآن</small>
        </span>
      </button>

      <div className="nav-search">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search Surah, Ayah, or topic..."
          aria-label="Search Surah"
        />
      </div>

      <div className="nav-actions">
        <button type="button" className="glass-pill" onClick={onToggleLang}>
          {lang === 'ur' ? 'اردو | EN' : 'EN | اردو'}
        </button>
      </div>
    </header>
  );
}
