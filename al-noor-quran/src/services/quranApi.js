const BASE_URL = 'https://api.alquran.cloud/v1';

export async function fetchSurahList() {
  const res = await fetch(`${BASE_URL}/surah`);
  if (!res.ok) throw new Error('Failed to load Surahs');
  const data = await res.json();
  return data.data;
}

export async function fetchSurahBundle(surahNumber, reciter = 'ar.alafasy') {
  const editions = `quran-uthmani,ur.jalandhry,en.asad,${reciter}`;
  const res = await fetch(`${BASE_URL}/surah/${surahNumber}/editions/${editions}`);
  if (!res.ok) throw new Error('Failed to load Surah verses');
  const data = await res.json();

  const [arabic, urdu, english, audio] = data.data;

  return {
    number: arabic.number,
    name: arabic.name,
    englishName: arabic.englishName,
    revelationType: arabic.revelationType,
    ayahs: arabic.ayahs.map((ayah, idx) => ({
      number: ayah.number,
      numberInSurah: ayah.numberInSurah,
      arabic: ayah.text,
      urdu: urdu?.ayahs?.[idx]?.text || '',
      english: english?.ayahs?.[idx]?.text || '',
      audio: audio?.ayahs?.[idx]?.audio || ''
    }))
  };
}