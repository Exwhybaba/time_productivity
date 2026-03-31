import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import WeeklyTimetable from './pages/WeeklyTimetable';
import ProgrammingPlan from './pages/programmingPlan';
import ProgressTracker from './pages/ProgressTracker';


function App() {
  return (
    <Router>
      <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'sans-serif' }}>
        <nav style={{ width: '220px', padding: '1.5rem', background: '#2c3e50', color: 'white' }}>
          <h2 style={{ marginBottom: '2rem' }}>Timetable App</h2>
          <ul style={{ listStyleType: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <li><Link to="/" style={{ color: 'white', textDecoration: 'none' }}>📊 Dashboard</Link></li>
            <li><Link to="/timetable" style={{ color: 'white', textDecoration: 'none' }}>🗓️ Weekly Timetable</Link></li>
            <li><Link to="/plan" style={{ color: 'white', textDecoration: 'none' }}>💻 Programming Plan</Link></li>
            <li><Link to="/progress" style={{ color: 'white', textDecoration: 'none' }}>📈 Progress Tracker</Link></li>
          </ul>
        </nav>
        <main style={{ padding: '2rem', flex: 1, background: '#f8f9fa' }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/timetable" element={<WeeklyTimetable />} />
            <Route path="/plan" element={<ProgrammingPlan />} />
            <Route path="/progress" element={<ProgressTracker />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;