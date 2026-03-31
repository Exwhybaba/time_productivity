import { useEffect, useState } from 'react'; // Removed React import as it's not directly used
import { getSchedule, getScheduleByDay, createScheduleEntry, updateScheduleEntry, deleteScheduleEntry } from '../api';
import type { ScheduleEntry } from '../types';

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

const WeeklyTimetable = () => {
  const [schedule, setSchedule] = useState<ScheduleEntry[]>([]);
  const [form, setForm] = useState({ day: 'Monday', time: '', activity: '' }); // State for the form inputs
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null); // State to track which entry is being edited

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.time || !form.activity) return;
    try {
      if (editingEntryId) {
        // If editing an existing entry
        await updateScheduleEntry(editingEntryId, form);
        setEditingEntryId(null); // Exit edit mode
      } else {
        // If creating a new entry
        await createScheduleEntry(form);
      }
      setForm({ ...form, time: '', activity: '' }); // keep the day selected
      fetchSchedule(form.day); // Re-fetch schedule for the current day
    } catch (error) {
      console.error("Failed to create schedule entry:", error);
      // TODO: Display a user-friendly error message
    }
  };


  const handleCancelEdit = () => {
    setEditingEntryId(null);
    setForm({ day: 'Monday', time: '', activity: '' }); // Reset form to default day
  };

  const handleEdit = (entry: ScheduleEntry) => {
    setEditingEntryId(entry._id);
    setForm({ day: entry.day, time: entry.time, activity: entry.activity });
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteScheduleEntry(id);
      fetchSchedule(form.day); // Re-fetch schedule for the current day
    } catch (error) {
      console.error("Failed to delete schedule entry:", error);
      // TODO: Display a user-friendly error message
    }
  };

  // Function to fetch schedule, now accepts an optional day filter
  const fetchSchedule = (day?: string) => {
    // Assuming getSchedule can take a day parameter to filter on the backend
    // Use getScheduleByDay when a day is provided, otherwise use getSchedule (which fetches all)
    (day ? getScheduleByDay(day) : getSchedule())
      .then(res => { // res.data is already an array of ScheduleEntry
        // Sort the schedule entries by time after fetching
        const sortedSchedule = res.data.sort((a: ScheduleEntry, b: ScheduleEntry) =>
          parseTime(a.time) - parseTime(b.time)
        );
        setSchedule(sortedSchedule);
      })
      .catch(error => {
        console.error("Failed to fetch schedule:", error);
        // TODO: Display a user-friendly error message
      });
  };

  useEffect(() => {
    // Fetch schedule for the currently selected day when the component mounts or form.day changes
    fetchSchedule(form.day);
  }, [form.day]); // Dependency array includes form.day to re-fetch when the selected day changes

  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem', color: '#333' }}>Weekly Timetable</h1>
      <form onSubmit={handleSubmit} style={{ // Consolidated form
        marginBottom: '2rem',
        display: 'flex',
        gap: '1rem',
        alignItems: 'center',
        backgroundColor: '#f9f9f9', // Light background for the form
        padding: '1rem',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
      }}>
        <select value={form.day} onChange={e => setForm({ ...form, day: e.target.value })} style={{
          padding: '0.6rem 0.8rem',
          border: '1px solid #ccc',
          borderRadius: '4px',
          backgroundColor: 'white'
        }}>
          {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(d => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
        <input
          type="time"
          value={form.time}
          onChange={e => setForm({ ...form, time: e.target.value })}
          required
          style={{
            padding: '0.6rem 0.8rem',
            border: '1px solid #ccc',
            borderRadius: '4px'
          }}
        />
        <input
          type="text"
          placeholder="Activity"
          value={form.activity}
          onChange={e => setForm({ ...form, activity: e.target.value })}
          required
          style={{
            padding: '0.6rem 0.8rem',
            border: '1px solid #ccc',
            borderRadius: '4px',
            flex: 1
          }}
        />
        {editingEntryId ? (
          <>
            <button type="submit" style={{
              padding: '0.6rem 1.2rem',
              background: '#28a745', // Green for update
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}>Update Entry</button>
            <button type="button" onClick={handleCancelEdit} style={{
              padding: '0.6rem 1.2rem',
              background: '#6c757d', // Gray for cancel
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}>Cancel</button>
          </>
        ) : (
          <>
            <button type="submit" style={{
              padding: '0.6rem 1.2rem',
              background: '#3498db',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}>Add Entry</button>
          </>
        )}
      </form>

      <div style={{
        background: 'white',
        borderRadius: '8px',
        overflow: 'hidden',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        border: '1px solid #e0e0e0' // Added a subtle border
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.95rem' }}>
          <thead style={{ background: '#f5f5f5' }}> {/* Lighter header background */}
            <tr>
              <th style={{ padding: '1rem', borderBottom: '2px solid #e0e0e0', color: '#555' }}>Day</th>
              <th style={{ padding: '1rem', borderBottom: '2px solid #e0e0e0', color: '#555' }}>Time</th>
              <th style={{ padding: '1rem', borderBottom: '2px solid #e0e0e0', color: '#555' }}>Activity</th>
              <th style={{ padding: '1rem', borderBottom: '2px solid #e0e0e0', color: '#555' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {schedule.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ textAlign: 'center', padding: '1rem', color: '#777' }}>No schedule entries for {form.day}.</td>
              </tr>
            ) : (
              schedule.map((entry: ScheduleEntry, index: number) => (
                <tr key={entry._id} style={{
                  borderBottom: '1px solid #eee', // Consistent bottom border
                  background: index % 2 === 0 ? '#fff' : '#fcfcfc', // Subtle zebra striping
                  transition: 'background-color 0.2s ease' // Smooth hover transition
                }}
                  onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#f0f8ff')} // Hover effect
                  onMouseOut={(e) => (e.currentTarget.style.backgroundColor = index % 2 === 0 ? '#fff' : '#fcfcfc')}
                >
                <td style={{ padding: '1rem' }}>{entry.day}</td>
                <td style={{ padding: '1rem' }}>{entry.time}</td>
                <td style={{ padding: '1rem' }}>{entry.activity}</td>
                <td style={{ padding: '1rem' }}>
                  <button onClick={() => handleEdit(entry)} title="Edit entry" style={{
                    background: 'none',
                    border: 'none',
                    color: '#f39c12',
                    cursor: 'pointer',
                    fontSize: '1.2rem',
                    marginRight: '0.5rem'
                  }}>✎</button>
                  <button onClick={() => handleDelete(entry._id)} title="Delete entry" style={{
                    background: 'none',
                    border: 'none',
                    color: '#e74c3c',
                    cursor: 'pointer',
                    fontSize: '1.1rem'
                  }}>✖</button>
                </td>
              </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default WeeklyTimetable;