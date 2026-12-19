export default function SurahSiderbar({
  surahs,
  selectedSurahNumber,
  onSelectSurah,
  fontSize,
  onFontSizeChange,
  showUrdu,
  onToggleUrdu,
  showEnglish,
  onToggleEnglish,
}) {
  return (
    <aside className="glass-panel sidebar">
      <div className="sidebar-list">
        {surahs.map((surah) => {
          const isActive = surah.number === selectedSurahNumber;
          return (
            <button
              key={surah.number}
              type="button"
              className={`surah-item ${isActive ? 'is-active' : ''}`}
              onClick={() => onSelectSurah(surah.number)}
            >
              <span>
                {surah.number}. {surah.englishName}
              </span>
              <small>({surah.numberOfAyahs})</small>
            </button>
          );
        })}
      </div>

      <div className="sidebar-prefs">
        <h4>Reading Preferences</h4>

        <label className="pref-row">
          <span>Arabic Size</span>
          <input
            type="range"
            min="22"
            max="46"
            value={fontSize}
            onChange={(e) => onFontSizeChange(Number(e.target.value))}
          />
        </label>

        <div className="pref-toggles">
          <button
            type="button"
            className={`glass-pill ${showUrdu ? 'is-active' : ''}`}
            onClick={onToggleUrdu}
          >
            Urdu
          </button>
          <button
            type="button"
            className={`glass-pill ${showEnglish ? 'is-active' : ''}`}
            onClick={onToggleEnglish}
          >
            English
          </button>
        </div>
      </div>
    </aside>
  );
}