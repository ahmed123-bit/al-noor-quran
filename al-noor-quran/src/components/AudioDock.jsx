export default function AudioDock({
  surahName,
  activeAyah,
  isPlaying,
  loopCount,
  onTogglePlay,
  onPrev,
  onNext,
  onChangeLoop,
}) {
  return (
    <footer className="glass-panel audio-dock">
      <div className="audio-info">
        <strong>Sheikh Mishary Rashid Alafasy</strong>
        <small>
          {activeAyah
            ? `${surahName} · Ayah ${activeAyah.numberInSurah}`
            : 'Select an Ayah to play'}
        </small>
      </div>

      <div className="audio-controls">
        <button type="button" className="icon-btn" onClick={onPrev} title="Previous Ayah">
          ⏮
        </button>
        <button
          type="button"
          className="play-main-btn"
          onClick={onTogglePlay}
          disabled={!activeAyah}
          title={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? '⏸' : '▶'}
        </button>
        <button type="button" className="icon-btn" onClick={onNext} title="Next Ayah">
          ⏭
        </button>
      </div>

      <div className="audio-options">
        <span className="loop-label">Loop:</span>
        {[1, 3, 5].map((count) => (
          <button
            key={count}
            type="button"
            className={`glass-pill ${loopCount === count ? 'is-active' : ''}`}
            onClick={() => onChangeLoop(count)}
          >
            {count === 1 ? 'Off' : `${count}x`}
          </button>
        ))}
      </div>
    </footer>
  );
}