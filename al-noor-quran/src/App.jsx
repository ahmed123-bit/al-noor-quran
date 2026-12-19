import { useEffect, useMemo, useRef, useState } from 'react';
import './style/glass.css';
import { MOODS } from './data/moods';
import { fetchSurahBundle, fetchSurahList } from './services/quranApi';
import Navbar from './components/Navbar';
import Moodbar from './components/Moodbar';
import SurahSiderbar from './components/SurahSiderbar';
import ReadingCanvas from './components/ReadingCanvas';
import AudioDock from './components/AudioDock';

export default function App() {
  const [surahs, setSurahs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSurahNumber, setSelectedSurahNumber] = useState(67); // Al-Mulk
  const [surahData, setSurahData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [lang, setLang] = useState('ur');
  const [showUrdu, setShowUrdu] = useState(true);
  const [showEnglish, setShowEnglish] = useState(true);
  const [fontSize, setFontSize] = useState(34);

  const [selectedMood, setSelectedMood] = useState(null);
  const [bookmarks, setBookmarks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('alnoor_bookmarks') || '[]');
    } catch {
      return [];
    }
  });
  const [streakCount, setStreakCount] = useState(() => {
    const saved = Number(localStorage.getItem('alnoor_streak') || '1');
    return Number.isFinite(saved) && saved > 0 ? saved : 1;
  });

  // Audio state
  const audioRef = useRef(new Audio());
  const [activeAyahNumber, setActiveAyahNumber] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loopCount, setLoopCount] = useState(1);
  const playCounterRef = useRef(0);

  // Load Surah list once
  useEffect(() => {
    fetchSurahList()
      .then((list) => setSurahs(list))
      .catch(() => setError('Could not load Surah list. Check your internet connection.'));
  }, []);

  // Load selected Surah bundle
  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError('');

    fetchSurahBundle(selectedSurahNumber)
      .then((bundle) => {
        if (ignore) return;
        setSurahData(bundle);
        setActiveAyahNumber(null);
        setIsPlaying(false);
        audioRef.current.pause();
      })
      .catch(() => {
        if (!ignore) setError('Failed to load this Surah. Please try again.');
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [selectedSurahNumber]);

  // Persist bookmarks & bump daily streak once per day
  useEffect(() => {
    localStorage.setItem('alnoor_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    const lastDay = localStorage.getItem('alnoor_last_day');
    if (lastDay !== today) {
      const nextStreak = lastDay ? streakCount + 1 : 1;
      localStorage.setItem('alnoor_last_day', today);
      localStorage.setItem('alnoor_streak', String(nextStreak));
      setStreakCount(nextStreak);
    }
  }, [streakCount]);

  // Audio ended handler with loop support
  useEffect(() => {
    const audio = audioRef.current;

    const handleEnded = () => {
      playCounterRef.current += 1;
      if (playCounterRef.current < loopCount) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
        return;
      }

      // Move to next Ayah if available
      if (surahData && activeAyahNumber) {
        const nextIndex = surahData.ayahs.findIndex(
          (a) => a.numberInSurah === activeAyahNumber + 1
        );
        if (nextIndex !== -1) {
          const nextAyah = surahData.ayahs[nextIndex];
          playCounterRef.current = 0;
          setActiveAyahNumber(nextAyah.numberInSurah);
          if (nextAyah.audio) {
            audio.src = nextAyah.audio;
            audio.play().catch(() => {});
          }
          return;
        }
      }

      setIsPlaying(false);
      playCounterRef.current = 0;
    };

    audio.addEventListener('ended', handleEnded);
    return () => audio.removeEventListener('ended', handleEnded);
  }, [activeAyahNumber, loopCount, surahData]);

  const filteredSurahs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return surahs;
    return surahs.filter(
      (s) =>
        String(s.number) === q ||
        s.englishName.toLowerCase().includes(q) ||
        s.name.includes(q)
    );
  }, [surahs, searchQuery]);

  const activeAyah = useMemo(() => {
    if (!surahData || !activeAyahNumber) return null;
    return surahData.ayahs.find((a) => a.numberInSurah === activeAyahNumber) || null;
  }, [surahData, activeAyahNumber]);

  const playAyah = (ayah) => {
    const audio = audioRef.current;
    if (activeAyahNumber === ayah.numberInSurah && isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }
    if (!ayah.audio) return;

    playCounterRef.current = 0;
    setActiveAyahNumber(ayah.numberInSurah);
    audio.src = ayah.audio;
    audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
  };

  const handleTogglePlay = () => {
    const audio = audioRef.current;
    if (!activeAyah) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const handlePrev = () => {
    if (!surahData) return;
    const currentIdx = surahData.ayahs.findIndex((a) => a.numberInSurah === activeAyahNumber);
    const prevAyah = currentIdx > 0 ? surahData.ayahs[currentIdx - 1] : surahData.ayahs[0];
    if (prevAyah) playAyah(prevAyah);
  };

  const handleNext = () => {
    if (!surahData) return;
    const currentIdx = surahData.ayahs.findIndex((a) => a.numberInSurah === activeAyahNumber);
    const nextAyah =
      currentIdx !== -1 && currentIdx < surahData.ayahs.length - 1
        ? surahData.ayahs[currentIdx + 1]
        : surahData.ayahs[0];
    if (nextAyah) playAyah(nextAyah);
  };

  const handleToggleBookmark = (ayahNum) => {
    const key = `${selectedSurahNumber}:${ayahNum}`;
    setBookmarks((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const handleSelectMood = (mood) => {
    setSelectedMood(mood);
    setSelectedSurahNumber(mood.surahNumber);
  };

  const handleToggleLang = () => {
    setLang((prev) => {
      const next = prev === 'ur' ? 'en' : 'ur';
      if (next === 'ur') {
        setShowUrdu(true);
      } else {
        setShowEnglish(true);
      }
      return next;
    });
  };

  return (
    <div className="app-shell">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        lang={lang}
        onToggleLang={handleToggleLang}
        onResetView={() => {
          setSelectedMood(null);
          setSelectedSurahNumber(67);
        }}
      />

      <Moodbar
        moods={MOODS}
        selectedMoodId={selectedMood?.id || null}
        onSelectMood={handleSelectMood}
        streakCount={streakCount}
        dailyGoalLabel="Daily Goal: 5 Ayahs (Al-Mulk)"
      />

      <div className="workspace-grid">
        <SurahSiderbar
          surahs={filteredSurahs}
          selectedSurahNumber={selectedSurahNumber}
          onSelectSurah={(num) => {
            setSelectedMood(null);
            setSelectedSurahNumber(num);
          }}
          fontSize={fontSize}
          onFontSizeChange={setFontSize}
          showUrdu={showUrdu}
          onToggleUrdu={() => setShowUrdu((v) => !v)}
          showEnglish={showEnglish}
          onToggleEnglish={() => setShowEnglish((v) => !v)}
        />

        <ReadingCanvas
          surah={surahData}
          loading={loading}
          error={error}
          fontSize={fontSize}
          showUrdu={showUrdu}
          showEnglish={showEnglish}
          activeAyahNumber={activeAyahNumber}
          bookmarks={bookmarks}
          onPlayAyah={playAyah}
          onToggleBookmark={handleToggleBookmark}
          moodBanner={
            selectedMood && selectedMood.surahNumber === selectedSurahNumber
              ? selectedMood
              : null
          }
        />
      </div>

      <AudioDock
        surahName={surahData?.englishName || 'Al-Mulk'}
        activeAyah={activeAyah}
        isPlaying={isPlaying}
        loopCount={loopCount}
        onTogglePlay={handleTogglePlay}
        onPrev={handlePrev}
        onNext={handleNext}
        onChangeLoop={setLoopCount}
      />
    </div>
  );
}