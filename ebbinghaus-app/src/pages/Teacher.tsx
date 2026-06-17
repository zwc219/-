import React, { useState } from 'react';
import { type Word, getWords, addWord } from '../utils/storage';

export const TeacherPage: React.FC = () => {
  const [words, setWords] = useState<Word[]>(() => getWords());
  const [lesson, setLesson] = useState(1);
  const [kanji, setKanji] = useState('');
  const [meaning, setMeaning] = useState('');
  const [kana, setKana] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kanji || !meaning || !kana) return;

    addWord({
      lesson,
      kanji,
      meaning,
      kana,
    });

    setKanji('');
    setMeaning('');
    setKana('');
    setWords(getWords());
  };

  return (
    <div className="max-w-4xl mx-auto text-left">
      <h1 className="text-3xl font-bold mb-8 text-blue-600">教师端 - 词库管理</h1>

      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-xl font-semibold mb-4">录入新单词</h2>
        <form onSubmit={handleSubmit} className="flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[150px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">课数</label>
            <input
              type="number"
              value={lesson}
              onChange={(e) => setLesson(Number(e.target.value))}
              className="w-full border border-gray-300 rounded px-3 py-2"
              min="1"
              required
            />
          </div>
          <div className="flex-1 min-w-[150px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">汉字/日文</label>
            <input
              type="text"
              value={kanji}
              onChange={(e) => setKanji(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2"
              placeholder="例如：先生"
              required
            />
          </div>
          <div className="flex-1 min-w-[150px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">假名 (正确答案)</label>
            <input
              type="text"
              value={kana}
              onChange={(e) => setKana(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2"
              placeholder="例如：せんせい"
              required
            />
          </div>
          <div className="flex-1 min-w-[150px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">中文释义</label>
            <input
              type="text"
              value={meaning}
              onChange={(e) => setMeaning(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2"
              placeholder="例如：老师"
              required
            />
          </div>
          <button
            type="submit"
            className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600 transition"
          >
            添加
          </button>
        </form>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">已录入词库 (共 {words.length} 个)</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">课数</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">汉字</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">假名</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">释义</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {words.sort((a, b) => a.lesson - b.lesson).map((word) => (
                <tr key={word.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">第 {word.lesson} 课</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{word.kanji}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{word.kana}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{word.meaning}</td>
                </tr>
              ))}
              {words.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-4 text-center text-sm text-gray-500">
                    暂无单词，请在上方的表单中添加
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
