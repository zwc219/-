import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { getDueWords, getWords } from '../utils/storage';

export const HomePage: React.FC = () => {
  const [totalWords] = useState(() => getWords().length);
  const [dueCount] = useState(() => getDueWords().length);

  return (
    <div className="max-w-3xl mx-auto mt-12 text-center">
      <h1 className="text-4xl font-extrabold text-gray-900 mb-6">假名记忆曲线</h1>
      <p className="text-lg text-gray-600 mb-12">基于艾宾浩斯记忆算法，高效攻克日语单词与假名。</p>

      <div className="grid md:grid-cols-2 gap-8">

        {/* Student Section */}
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 flex flex-col items-center">
          <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-2xl mb-4">
            📚
          </div>
          <h2 className="text-2xl font-bold mb-2">学生学习端</h2>
          <p className="text-gray-500 mb-6">
            今日待学习/复习任务：<span className="font-bold text-red-500 text-xl">{dueCount}</span> 个
          </p>

          <Link
            to="/study"
            className={`w-full py-3 rounded-xl font-bold text-lg transition-colors ${
              dueCount > 0
                ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md'
                : 'bg-gray-200 text-gray-500 cursor-not-allowed'
            }`}
            onClick={(e) => dueCount === 0 && e.preventDefault()}
          >
            {dueCount > 0 ? '开始学习' : '今日任务已完成'}
          </Link>
        </div>

        {/* Teacher Section */}
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 flex flex-col items-center">
          <div className="w-16 h-16 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center text-2xl mb-4">
            👨‍🏫
          </div>
          <h2 className="text-2xl font-bold mb-2">教师管理端</h2>
          <p className="text-gray-500 mb-6">
            词库总单词数：<span className="font-bold text-purple-600 text-xl">{totalWords}</span> 个
          </p>

          <Link
            to="/teacher"
            className="w-full py-3 rounded-xl font-bold text-lg bg-purple-600 hover:bg-purple-700 text-white shadow-md transition-colors block"
          >
            管理词库
          </Link>
        </div>

      </div>
    </div>
  );
};
