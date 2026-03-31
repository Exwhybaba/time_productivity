import { useEffect, useState } from 'react'; // Removed React import as it's not directly used
import { getSchedule, getProgrammingPlans, getAllProgress } from '../api';
import type { ScheduleEntry, WeekPlan, DailyProgress } from '../types';

// Helper function to parse time strings into a comparable format (minutes from midnight)
const parseTime = (timeStr: string): number => {
  // ✅ Grab AM/PM from anywhere in the full string as fallback
  // Handles "1:00-2:00 PM" where PM is at the end, not on the start time
  const globalAmpm = timeStr.match(/(AM|PM)/i)?.[1].toUpperCase() || '';

  const timePart = timeStr.split('-')[0].trim();
  const parts = timePart.match(/(\d+)(:\d+)?\s*(AM|PM)?/i);

  if (!parts) return 0;

  let hour = parseInt(parts[1], 10);
  const minute = parts[2] ? parseInt(parts[2].substring(1), 10) : 0;
  // Use the time part's own AM/PM first, fall back to the global one
  const ampm = parts[3] ? parts[3].toUpperCase() : globalAmpm;

  if (ampm === 'PM' && hour < 12) hour += 12;
  else if (ampm === 'AM' && hour === 12) hour = 0;

  return hour * 60 + minute;
};

const Dashboard = () => {
  const [schedule, setSchedule] = useState<ScheduleEntry[]>([]);
  const [plans, setPlans] = useState<WeekPlan[]>([]);
  const [history, setHistory] = useState<DailyProgress[]>([]);

  useEffect(() => {
    // Fetch schedule entries
    getSchedule()
      .then(res => setSchedule(res.data))
      .catch(error => {
        console.error("Failed to fetch schedule:", error);
        // TODO: Display a user-friendly error message
      });

    // Fetch programming plans
    getProgrammingPlans()
      .then(res => setPlans(res.data))
      .catch(error => {
        console.error("Failed to fetch programming plans:", error);
        // TODO: Display a user-friendly error message
      });

    // Fetch progress history
    getAllProgress()
      .then(res => setHistory(res.data))
      .catch(error => {
        console.error("Failed to fetch progress history:", error);
      });
  }, []);

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const todayTasks = schedule
    .filter(s => s.day === today)
    .sort((a, b) => parseTime(a.time) - parseTime(b.time)); // Sort by time

  // --- Analytics Calculations ---
  const toDateStr = (d: Date) => d.toISOString().split('T')[0];

  // 1. Timetable Progress (Last 7 Days)
  let completedThisWeek = 0;
  let totalScheduledThisWeek = 0;

  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = toDateStr(d);
    const dayName = new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long' });

    const entriesForDay = schedule.filter(s => s.day === dayName).length;
    const log = history.find(h => h.date === dateStr);
    const done = log?.completedEntries.length || 0;

    totalScheduledThisWeek += entriesForDay;
    completedThisWeek += done;
  }

  const weeklyTimetableRate = totalScheduledThisWeek > 0
    ? Math.round((completedThisWeek / totalScheduledThisWeek) * 100)
    : 0;

  // 2. Programming Plans Progress (All Time)
  let totalPlanTasks = 0;
  let completedPlanTasks = 0;
  plans.forEach(plan => {
    plan.tasks.forEach(task => {
      totalPlanTasks++;
      if (task.completed) completedPlanTasks++;
    });
  });

  const planCompletionRate = totalPlanTasks > 0
    ? Math.round((completedPlanTasks / totalPlanTasks) * 100)
    : 0;
  // ------------------------------

  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem', color: '#333' }}>Dashboard</h1>
      <div style={{ display: 'grid', gap: '2rem', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
        <section style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          border: '1px solid #e0e0e0' // Added a subtle border
        }}>
          <h2 style={{ borderBottom: '2px solid #eee', paddingBottom: '0.5rem' }}>Today's Tasks ({today})</h2>
          {todayTasks.length === 0 ? <p style={{ color: '#666' }}>No tasks scheduled for today. Enjoy your free time!</p> : (
            <ul style={{ listStyleType: 'none', paddingLeft: '0', marginTop: '1rem' }}> {/* Removed default padding */}
              {todayTasks.map((task: ScheduleEntry) => (
                <li key={task._id} style={{
                  marginBottom: '0.8rem', // Increased spacing
                  padding: '0.6rem 0', // Added padding
                  borderBottom: '1px dashed #f0f0f0', // Dashed separator
                  display: 'flex',
                  alignItems: 'baseline'
                }}>
                  <strong>{task.time}:</strong> {task.activity}
                </li>
              ))}
            </ul>
          )}
        </section>
        <section style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          border: '1px solid #e0e0e0' // Added a subtle border
        }}>
          <h2 style={{ borderBottom: '2px solid #eee', paddingBottom: '0.5rem' }}>Weekly Progress Analytics</h2>
          
          <div style={{ marginTop: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
              <strong>Timetable (Last 7 Days)</strong>
              <span>{completedThisWeek} / {totalScheduledThisWeek} tasks ({weeklyTimetableRate}%)</span>
            </div>
            <div style={{ background: '#f0f0f0', borderRadius: '999px', height: '10px', overflow: 'hidden' }}>
              <div style={{ width: `${weeklyTimetableRate}%`, background: weeklyTimetableRate === 100 ? '#27ae60' : weeklyTimetableRate >= 50 ? '#f39c12' : '#e74c3c', height: '100%', borderRadius: '999px', transition: 'width 0.4s ease' }} />
            </div>
          </div>

          <div style={{ marginTop: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
              <strong>Programming Plans (Overall)</strong>
              <span>{completedPlanTasks} / {totalPlanTasks} tasks ({planCompletionRate}%)</span>
            </div>
            <div style={{ background: '#f0f0f0', borderRadius: '999px', height: '10px', overflow: 'hidden' }}>
              <div style={{ width: `${planCompletionRate}%`, background: planCompletionRate === 100 ? '#27ae60' : planCompletionRate >= 50 ? '#3498db' : '#9b59b6', height: '100%', borderRadius: '999px', transition: 'width 0.4s ease' }} />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;