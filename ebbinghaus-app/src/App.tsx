import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { HomePage } from './pages/Home';
import { TeacherPage } from './pages/Teacher';
import { StudyPage } from './pages/Study';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50 text-gray-900 font-sans p-4">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/teacher" element={<TeacherPage />} />
          <Route path="/study" element={<StudyPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
