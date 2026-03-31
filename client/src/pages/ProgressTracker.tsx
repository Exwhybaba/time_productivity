import { useEffect, useState } from 'react';
import { getSchedule, getProgress, getAllProgress, toggleProgressEntry } from '../api';
import type { ScheduleEntry, DailyProgress } from '../types';

const parseTime = (timeStr: string): number => {
  const globalAmpm = timeStr.match(/(AM|PM)/i)?.[1].toUpperCase() || '';
  const timePart = timeStr.split('-')[0].trim();
  const parts = timePart.match(/(\d+)(:\d+)?\s*(AM|PM)?/i);
  if (!parts) return 0;
  let hour = parseInt(parts[1], 10);
  const minute = parts[2] ? parseInt(parts[2].substring(1), 10) : 0;
  const ampm = parts[3] ? parts[3].toUpperCase() : globalAmpm;
  if (ampm === 'PM' && hour < 12) hour += 12;
  else if (ampm === 'AM' && hour === 12) hour = 0;
  return hour * 60 + minute;
};

const toDateStr = (d: Date) => d.toISOString().split('T')[0]; // "2026-03-28"

const ProgressTracker = () => {
  const [schedule, setSchedule] = useState<ScheduleEntry[]>([]);
  const [progress, setProgress] = useState<DailyProgress>({ date: '', completedEntries: [] });
  const [history, setHistory] = useState<DailyProgress[]>([]);
  const [selectedDate, setSelectedDate] = useState(toDateStr(new Date()));

  // Fetch schedule + progress whenever selectedDate changes
  useEffect(() => {
    getSchedule()
      .then(res => setSchedule(res.data))
      .catch(console.error);

    getProgress(selectedDate)
      .then(res => setProgress(res.data))
      .catch(console.error);

    getAllProgress()
      .then(res => setHistory(res.data))
      .catch(console.error);
  }, [selectedDate]);

  const dayForDate = new Date(selectedDate + 'T12:00:00')
    .toLocaleDateString('en-US', { weekday: 'long' });

  const todayEntries = schedule
    .filter(s => s.day === dayForDate)
    .sort((a, b) => parseTime(a.time) - parseTime(b.time));

  const isCompleted = (id: string) => progress.completedEntries.includes(id);

  const handleToggle = async (entryId: string) => {
    try {
      const res = await toggleProgressEntry(selectedDate, entryId);
      setProgress(res.data);
    } catch (error) {
      console.error('Failed to toggle entry:', error);
    }
  };

  const completedCount = todayEntries.filter(e => isCompleted(e._id)).length;
  const totalCount = todayEntries.length;
  const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Calculate current streak (consecutive days with 100% completion)
  const streak = (() => {
    let count = 0;
    const d = new Date();
    d.setDate(d.getDate() - 1); // start from yesterday
    for (let i = 0; i < 30; i++) {
      const dateStr = toDateStr(d);
      const log = history.find(h => h.date === dateStr);
      const dayName = new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long' });
      const entriesForDay = schedule.filter(s => s.day === dayName).length;
      if (log && entriesForDay > 0 && log.completedEntries.length === entriesForDay) {
        count++;
        d.setDate(d.getDate() - 1);
      } else break;
    }
    return count;
  })();

  const progressColor = percentage === 100 ? '#27ae60' : percentage >= 50 ? '#f39c12' : '#e74c3c';

  return (
    <div style={{ fontFamily: 'sans-serif' }}>
      <h1 style={{ marginBottom: '0.5rem', color: '#333' }}>Progress Tracker</h1>

      {/* ── Stats Row ───────────────────────────────────────────── */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        {[
          { label: '🔥 Current Streak', value: `${streak} day${streak !== 1 ? 's' : ''}` },
          { label: "✅ Today's Progress", value: `${completedCount} / ${totalCount}` },
          { label: '📅 Days Tracked', value: history.length },
        ].map(stat => (
          <div key={stat.label} style={{ background: 'white', padding: '1rem 1.5rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', flex: '1', minWidth: '140px', textAlign: 'center' }}>
            <div style={{ fontSize: '0.8rem', color: '#888', marginBottom: '0.3rem' }}>{stat.label}</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#333' }}>{stat.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gap: '2rem', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>

        {/* ── Daily Checklist ─────────────────────────────────────── */}
        <section style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ margin: 0 }}>{dayForDate}'s Checklist</h2>
            <input
              type="date"
              value={selectedDate}
              max={toDateStr(new Date())}
              onChange={e => setSelectedDate(e.target.value)}
              style={{ padding: '0.4rem', borderRadius: '4px', border: '1px solid #ddd' }}
            />
          </div>

          {/* Progress Bar */}
          <div style={{ marginBottom: '1.2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#666', marginBottom: '0.3rem' }}>
              <span>{completedCount} of {totalCount} completed</span>
              <span style={{ fontWeight: 'bold', color: progressColor }}>{percentage}%</span>
            </div>
            <div style={{ background: '#f0f0f0', borderRadius: '999px', height: '10px', overflow: 'hidden' }}>
              <div style={{
                width: `${percentage}%`,
                background: progressColor,
                height: '100%',
                borderRadius: '999px',
                transition: 'width 0.4s ease'
              }} />
            </div>
          </div>

          {percentage === 100 && (
            <div style={{ background: '#eafaf1', border: '1px solid #27ae60', borderRadius: '6px', padding: '0.6rem 1rem', marginBottom: '1rem', color: '#27ae60', fontWeight: 'bold', textAlign: 'center' }}>
              🎉 Perfect day! All tasks completed!
            </div>
          )}

          {/* Checklist Items */}
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {todayEntries.map(entry => {
              const done = isCompleted(entry._id);
              return (
                <li
                  key={entry._id}
                  onClick={() => handleToggle(entry._id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '0.75rem',
                    padding: '0.75rem 0.5rem', borderBottom: '1px solid #f5f5f5',
                    cursor: 'pointer', borderRadius: '4px',
                    background: done ? '#f0fdf4' : 'transparent',
                    transition: 'background 0.2s'
                  }}
                >
                  <span style={{ fontSize: '1.2rem' }}>{done ? '✅' : '⬜'}</span>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: '#999' }}>{entry.time}</div>
                    <div style={{ color: done ? '#aaa' : '#333', textDecoration: done ? 'line-through' : 'none' }}>
                      {entry.activity}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {/* ── 7-Day History ───────────────────────────────────────── */}
        <section style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h2 style={{ marginTop: 0, borderBottom: '2px solid #eee', paddingBottom: '0.5rem' }}>Last 7 Days</h2>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {Array.from({ length: 7 }, (_, i) => {
              const d = new Date();
              d.setDate(d.getDate() - i);
              const dateStr = toDateStr(d);
              const dayName = new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long' });
              const entriesForDay = schedule.filter(s => s.day === dayName).length;
              const log = history.find(h => h.date === dateStr);
              const done = log?.completedEntries.length || 0;
              const pct = entriesForDay > 0 ? Math.round((done / entriesForDay) * 100) : 0;
              const color = pct === 100 ? '#27ae60' : pct >= 50 ? '#f39c12' : pct > 0 ? '#e74c3c' : '#ddd';

              return (
                <li key={dateStr} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem 0', borderBottom: '1px solid #f5f5f5' }}>
                  <div style={{ width: '90px', fontSize: '0.85rem', color: '#555' }}>
                    <div style={{ fontWeight: 'bold' }}>{i === 0 ? 'Today' : i === 1 ? 'Yesterday' : dayName}</div>
                    <div style={{ color: '#aaa', fontSize: '0.75rem' }}>{dateStr}</div>
                  </div>
                  <div style={{ flex: 1, background: '#f0f0f0', borderRadius: '999px', height: '8px', overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, background: color, height: '100%', borderRadius: '999px', transition: 'width 0.4s ease' }} />
                  </div>
                  <div style={{ fontSize: '0.8rem', color, fontWeight: 'bold', width: '45px', textAlign: 'right' }}>
                    {entriesForDay > 0 ? `${done}/${entriesForDay}` : '—'}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

      </div>
    </div>
  );
};

export default ProgressTracker;