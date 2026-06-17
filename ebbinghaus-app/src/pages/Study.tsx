import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDueWords, updateStudyRecord, type Word } from '../utils/storage';

export const StudyPage: React.FC = () => {
  const navigate = useNavigate();
  const [dueWords, setDueWords] = useState<{ word: Word }[]>(() => getDueWords());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [inputKana, setInputKana] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  if (dueWords.length === 0) {
    return (
      <div className="max-w-md mx-auto mt-20 p-8 bg-white rounded-xl shadow-lg text-center">
        <h2 className="text-2xl font-bold text-green-600 mb-4">太棒了！</h2>
        <p className="text-gray-600 mb-6">您已完成今天的学习和复习任务。</p>
        <button
          onClick={() => navigate('/')}
          className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition"
        >
          返回首页
        </button>
      </div>
    );
  }

  const currentTask = dueWords[currentIndex];
  const currentWord = currentTask.word;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (showResult || !inputKana.trim()) return;

    const correct = inputKana.trim() === currentWord.kana;
    setIsCorrect(correct);
    setShowResult(true);

    // Update Ebbinghaus record
    updateStudyRecord(currentWord.id, correct);
  };

  const handleNext = () => {
    setInputKana('');
    setShowResult(false);
    setIsCorrect(false);

    if (currentIndex < dueWords.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // Re-fetch in case we need to repeat wrong answers (in a real app we might handle this differently, but let's refresh list)
      const remaining = getDueWords();
      if (remaining.length > 0) {
        setDueWords(remaining);
        setCurrentIndex(0);
      } else {
        setDueWords([]);
      }
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-10">
      <div className="mb-4 flex justify-between items-center text-gray-600">
        <button onClick={() => navigate('/')} className="text-blue-500 hover:underline">
          &larr; 返回
        </button>
        <span>进度: {currentIndex + 1} / {dueWords.length}</span>
      </div>

      <div className="bg-white p-10 rounded-2xl shadow-xl text-center">
        <div className="mb-2 text-sm text-gray-500">第 {currentWord.lesson} 课</div>
        <h1 className="text-5xl font-bold text-gray-800 mb-4">{currentWord.kanji}</h1>
        <p className="text-xl text-gray-600 mb-8">{currentWord.meaning}</p>

        <form onSubmit={handleSubmit} className="mb-6">
          <input
            type="text"
            value={inputKana}
            onChange={(e) => setInputKana(e.target.value)}
            disabled={showResult}
            autoFocus
            className={`w-full max-w-sm text-center text-2xl border-b-2 px-4 py-2 focus:outline-none transition-colors ${
              showResult
                ? isCorrect
                  ? 'border-green-500 text-green-700 bg-green-50'
                  : 'border-red-500 text-red-700 bg-red-50'
                : 'border-gray-300 focus:border-blue-500'
            }`}
            placeholder="请输入假名..."
          />
        </form>

        {showResult ? (
          <div className="space-y-4">
            {isCorrect ? (
              <div className="text-green-600 font-bold text-xl">正确！🎉</div>
            ) : (
              <div className="text-red-600">
                <div className="font-bold text-xl mb-1">错误</div>
                <div>正确答案是: <span className="font-bold text-2xl">{currentWord.kana}</span></div>
              </div>
            )}
            <button
              onClick={handleNext}
              autoFocus
              className="bg-blue-500 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-600 transition w-full max-w-sm"
            >
              下一个
            </button>
          </div>
        ) : (
          <button
            onClick={handleSubmit}
            className="bg-gray-800 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-gray-700 transition w-full max-w-sm"
          >
            提交答案
          </button>
        )}
      </div>
    </div>
  );
};
