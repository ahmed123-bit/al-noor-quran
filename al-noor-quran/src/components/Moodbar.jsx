export default function Moodbar({
  moods,
  selectedMoodId,
  onSelectMood,
  streakCount,
  dailyGoalLabel,
}) {
  return (
    <section className="glass-panel moodbar" aria-label="Mood guidance">
      <div className="moodbar-left">
        <span className="moodbar-title">How are you feeling today?</span>
        <div className="mood-chips">
          {moods.map((mood) => {
            const isActive = mood.id === selectedMoodId;
            return (
              <button
                key={mood.id}
                type="button"
                className={`mood-chip ${isActive ? 'is-active' : ''}`}
                onClick={() => onSelectMood(mood)}
              >
                <span>{mood.icon}</span>
                <span>{mood.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="moodbar-right">
        <span className="goal-pill">{dailyGoalLabel}</span>
        <span className="streak-pill">🔥 {streakCount}-Day Streak</span>
      </div>
    </section>
  );
}