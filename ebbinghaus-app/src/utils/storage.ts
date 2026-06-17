export interface Word {
  id: string;
  lesson: number;
  kanji: string;
  meaning: string;
  kana: string;
}

export interface StudyRecord {
  wordId: string;
  nextReviewDate: number; // timestamp
  interval: number; // days
  repetition: number;
  efactor: number; // easiness factor for SM-2
}

const WORDS_STORAGE_KEY = 'ebbinghaus_words';
const RECORDS_STORAGE_KEY = 'ebbinghaus_records';

export const getWords = (): Word[] => {
  const data = localStorage.getItem(WORDS_STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveWords = (words: Word[]) => {
  localStorage.setItem(WORDS_STORAGE_KEY, JSON.stringify(words));
};

export const addWord = (word: Omit<Word, 'id'>) => {
  const words = getWords();
  const newWord: Word = {
    ...word,
    id: Date.now().toString() + Math.random().toString(36).substring(2, 9),
  };
  words.push(newWord);
  saveWords(words);
  return newWord;
};

export const getStudyRecords = (): StudyRecord[] => {
  const data = localStorage.getItem(RECORDS_STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveStudyRecords = (records: StudyRecord[]) => {
  localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(records));
};

// Simplified SuperMemo-2 Algorithm
// Grade: 0 (Blackout) to 5 (Perfect)
// For binary Kana input: 5 (Correct on first try), 0 (Incorrect)
export const updateStudyRecord = (wordId: string, isCorrect: boolean) => {
  const records = getStudyRecords();
  let record = records.find((r) => r.wordId === wordId);

  const grade = isCorrect ? 5 : 0;

  if (!record) {
    // New record
    record = {
      wordId,
      nextReviewDate: 0,
      interval: 0,
      repetition: 0,
      efactor: 2.5,
    };
    records.push(record);
  }

  if (grade >= 3) {
    if (record.repetition === 0) {
      record.interval = 1;
    } else if (record.repetition === 1) {
      record.interval = 6;
    } else {
      record.interval = Math.round(record.interval * record.efactor);
    }
    record.repetition += 1;
  } else {
    record.repetition = 0;
    record.interval = 1;
  }

  record.efactor = record.efactor + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02));
  if (record.efactor < 1.3) record.efactor = 1.3;

  const now = new Date();
  now.setDate(now.getDate() + record.interval);
  now.setHours(0, 0, 0, 0); // start of the day
  record.nextReviewDate = now.getTime();

  saveStudyRecords(records);
};

export const getDueWords = (): { word: Word; record?: StudyRecord }[] => {
  const words = getWords();
  const records = getStudyRecords();
  const now = Date.now();

  const due = words.map(word => {
    const record = records.find(r => r.wordId === word.id);
    return { word, record };
  }).filter(({ record }) => {
    // If no record, it's new and due
    if (!record) return true;
    // If nextReviewDate is in the past or today
    return record.nextReviewDate <= now;
  });

  return due;
};
