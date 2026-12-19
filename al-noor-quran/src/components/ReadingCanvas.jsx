export default function ReadingCanvas({
  surah,
  loading,
  error,
  fontSize,
  showUrdu,
  showEnglish,
  activeAyahNumber,
  bookmarks,
  onPlayAyah,
  onToggleBookmark,
  moodBanner,
}) {
  if (loading) {
    return (
      <main className="glass-panel reading-canvas">
        <p className="status-text">Loading Surah...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="glass-panel reading-canvas">
        <p className="status-text error-text">{error}</p>
      </main>
    );
  }

  if (!surah) return null;

  return (
    <main className="glass-panel reading-canvas">
      <div className="surah-header">
        <h2>
          {surah.englishName} · <span className="arabic-inline">{surah.name}</span>
        </h2>
        <p>
          {surah.ayahs.length} Verses · {surah.revelationType}
        </p>
      </div>

      {moodBanner && (
        <div className="mood-banner">
          <strong>{moodBanner.label}:</strong> {moodBanner.note} (Ayah {moodBanner.ayahNumber})
        </div>
      )}

      {surah.number !== 1 && surah.number !== 9 && (
        <div className="bismillah" dir="rtl">
          بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
        </div>
      )}

      <div className="ayah-list">
        {surah.ayahs.map((ayah) => {
          const isPlaying = activeAyahNumber === ayah.numberInSurah;
          const isBookmarked = bookmarks.includes(`${surah.number}:${ayah.numberInSurah}`);

          return (
            <article
              key={ayah.number}
              className={`ayah-card ${isPlaying ? 'is-playing' : ''}`}
            >
              <div className="ayah-top">
                <span className="ayah-num">{ayah.numberInSurah}</span>
                <div className="ayah-actions">
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => onPlayAyah(ayah)}
                    title="Play Ayah"
                  >
                    {isPlaying ? '⏸' : '▶'}
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => onToggleBookmark(ayah.numberInSurah)}
                    title="Bookmark Ayah"
                  >
                    {isBookmarked ? '🔖' : '📑'}
                  </button>
                </div>
              </div>

              <p className="arabic-text" dir="rtl" style={{ fontSize: `${fontSize}px` }}>
                {ayah.arabic}
              </p>

              {showUrdu && (
                <p className="urdu-text" dir="rtl">
                  {ayah.urdu}
                </p>
              )}

              {showEnglish && <p className="english-text">{ayah.english}</p>}
            </article>
          );
        })}
      </div>
    </main>
  );
}