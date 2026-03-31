import { useEffect, useState, useCallback } from 'react'; // Added useCallback
import { getProgrammingPlans, createProgrammingPlan, updateProgrammingPlan, deleteProgrammingPlan } from '../api';
import type { WeekPlan, WeekPlanTask } from '../types';

const ProgrammingPlan = () => {
  const [plans, setPlans] = useState<WeekPlan[]>([]); // State to hold all programming plans
  const [newPlanName, setNewPlanName] = useState('');
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [editPlanData, setEditPlanData] = useState<WeekPlan | null>(null);

  // Helper function to extract the week number for sorting
  const getWeekNumber = (weekString: string): number => {
    const match = weekString.match(/Week (\d+)/);
    return match ? parseInt(match[1], 10) : Infinity; // Return Infinity for plans that don't match the pattern
  };

  const fetchPlans = useCallback(() => {
    getProgrammingPlans()
      .then(res => {
        setPlans(res.data.sort((a, b) => getWeekNumber(a.week) - getWeekNumber(b.week)));
      })
      .catch(error => {
        console.error("Failed to fetch programming plans:", error);
        // TODO: Display a user-friendly error message, e.g., using a toast notification
      });
  }, []);

  useEffect(() => {
    fetchPlans(); // Fetch plans when the component mounts
  }, [fetchPlans]);

  const handleCreatePlan = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newPlanName.trim()) return; // Trim to prevent creating empty named plans
    try {
      await createProgrammingPlan({ week: newPlanName, tasks: [] });
      setNewPlanName('');
      fetchPlans();
    } catch (error) {
      console.error("Failed to create plan:", error);
      // TODO: Display a user-friendly error message
    }
  };

  const handleDeletePlan = async (id: string) => {
    try {
      await deleteProgrammingPlan(id);
      fetchPlans();
    } catch (error) {
      console.error("Failed to delete plan:", error);
      // TODO: Display a user-friendly error message
    }
  };

  const handleAddTask = async (plan: WeekPlan, taskDescription: string) => { // plan is WeekPlan, taskDescription is string
    const updatedPlan = { ...plan, tasks: [...plan.tasks, { description: taskDescription, completed: false }] };
    await updateProgrammingPlan(plan._id, updatedPlan); // Update the plan on the server
    fetchPlans(); // Re-fetch plans to update the UI
  };

  const handleToggleTask = async (plan: WeekPlan, taskId: string) => {
    try {
      const updatedTasks = plan.tasks.map(t => (t._id === taskId ? { ...t, completed: !t.completed } : t));
      await updateProgrammingPlan(plan._id, { ...plan, tasks: updatedTasks });
      fetchPlans();
    } catch (error) {
      console.error("Failed to toggle task:", error);
      // TODO: Display a user-friendly error message
    }
  };

  const handleSaveEdit = async () => {
    if (!editPlanData) return;
    try {
      await updateProgrammingPlan(editPlanData._id, editPlanData);
      setEditingPlanId(null);
      setEditPlanData(null);
      fetchPlans();
    } catch (error) {
      console.error("Failed to update plan:", error);
      // TODO: Display a user-friendly error message
    }
  };

  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem', color: '#333' }}>Programming Plan</h1>
      <form onSubmit={handleCreatePlan} style={{ marginBottom: '2rem', display: 'flex', gap: '1rem' }}>
        <input type="text" placeholder="e.g., Week 1 or React Basics" value={newPlanName} onChange={e => setNewPlanName(e.target.value)} required style={{ padding: '0.5rem', width: '300px' }} />
        <button type="submit" style={{ padding: '0.5rem 1rem', background: '#27ae60', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Create Plan</button>
      </form>

      <div style={{ display: 'grid', gap: '1.5rem', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
        {plans.map((plan: WeekPlan) => {
          const isEditing = editingPlanId === plan._id;
          return (
          <div key={plan._id} style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            {isEditing ? (
              <div style={{ marginBottom: '1rem' }}>
                <input
                  type="text"
                  value={editPlanData?.week || ''}
                  onChange={e => setEditPlanData(prev => prev ? { ...prev, week: e.target.value } : null)}
                  style={{ width: '100%', padding: '0.4rem', fontWeight: 'bold', fontSize: '1.1rem', border: '1px solid #ccc', borderRadius: '4px', boxSizing: 'border-box' }}
                />
              </div>
            ) : (
              <h3 style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #eee', paddingBottom: '0.5rem' }}>
                {plan.week} 
                <div>
                  <button onClick={() => { setEditingPlanId(plan._id); setEditPlanData(plan); }} style={{ background: 'none', border: 'none', color: '#f39c12', cursor: 'pointer', fontSize: '1.2rem', marginRight: '0.5rem' }} title="Edit Plan">✎</button>
                  <button onClick={() => handleDeletePlan(plan._id)} style={{ background: 'none', border: 'none', color: '#e74c3c', cursor: 'pointer', fontSize: '1.1rem' }} title="Delete Plan">✖</button>
                </div>
              </h3>
            )}
            
            <ul style={{ listStyleType: 'none', padding: 0, marginTop: '1rem' }}>
              {(isEditing ? editPlanData?.tasks || [] : plan.tasks).map((task: WeekPlanTask, index: number) => (
                <li key={task._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.4rem 0', borderBottom: '1px solid #f8f9fa' }}>
                  {isEditing ? (
                    <div style={{ display: 'flex', flex: 1, gap: '0.5rem' }}>
                      <input
                        type="text"
                        value={task.description}
                        onChange={e => {
                          if (!editPlanData) return;
                          const newTasks = [...editPlanData.tasks];
                          newTasks[index] = { ...newTasks[index], description: e.target.value };
                          setEditPlanData({ ...editPlanData, tasks: newTasks });
                        }}
                        style={{ flex: 1, padding: '0.3rem', border: '1px solid #ccc', borderRadius: '4px' }}
                      />
                      <button onClick={() => {
                        if (!editPlanData) return;
                        const newTasks = editPlanData.tasks.filter((_, i) => i !== index);
                        setEditPlanData({ ...editPlanData, tasks: newTasks });
                      }} style={{ background: '#e74c3c', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', padding: '0 0.5rem' }} title="Remove Task">✖</button>
                    </div>
                  ) : (
                    <span style={{ cursor: 'pointer', flex: 1, textDecoration: task.completed ? 'line-through' : 'none', color: task.completed ? '#aaa' : '#333' }} onClick={() => handleToggleTask(plan, task._id)}>
                      {task.completed ? '✅' : '⬜'} {task.description}
                    </span>
                  )}
                </li>
              ))}
            </ul>
            
            {isEditing ? (
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button onClick={handleSaveEdit} style={{ flex: 1, padding: '0.5rem', background: '#2ecc71', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Save Changes</button>
                <button onClick={() => { setEditingPlanId(null); setEditPlanData(null); }} style={{ flex: 1, padding: '0.5rem', background: '#95a5a6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Cancel</button>
              </div>
            ) : (
              <button style={{ marginTop: '1rem', width: '100%', padding: '0.5rem', background: '#ecf0f1', border: 'none', borderRadius: '4px', cursor: 'pointer' }} onClick={() => {
                const desc = window.prompt("Enter task description:");
                if (desc) handleAddTask(plan, desc);
              }}>+ Add Task</button>
            )}
          </div>
        );
        })}
      </div>
    </div>
  );
};

export default ProgrammingPlan;