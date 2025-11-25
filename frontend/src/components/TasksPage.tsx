import React, { useEffect, useState } from 'react';
import axios from 'axios';
// No DnD library used in simplified MVP; use move buttons instead

export default function TasksPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [title, setTitle] = useState('');
  const [course, setCourse] = useState('General');

  useEffect(() => { fetchTasks(); }, []);
  async function fetchTasks() { const res = await axios.get('http://localhost:4000/api/tasks'); setTasks(res.data); }

  async function addTask() {
    const res = await axios.post('http://localhost:4000/api/tasks', { title, description: '', dueDate: null, priority: 'medium', course });
    setTasks([res.data, ...tasks]);
    setTitle('');
  }

  async function moveTaskStatus(task: any, toStatus: string) {
    try {
      const res = await axios.patch(`http://localhost:4000/api/tasks/${task.id}`, { status: toStatus });
      setTasks(tasks.map(t => t.id === res.data.id ? res.data : t));
    } catch (err) { console.error(err); }
  }

  async function toggleComplete(task: any) {
    const res = await axios.patch(`http://localhost:4000/api/tasks/${task.id}`, { completed: !task.completed });
    setTasks(tasks.map(t => t.id === res.data.id ? res.data : t));
  }

  async function addToCalendar(task: any) {
    try {
      await axios.post('http://localhost:4000/api/calendar', { title: task.title, start: new Date().toISOString().slice(0,10) });
      alert('Added to calendar (today)');
    } catch (err) { console.error(err); }
  }

  async function editTask(task: any) {
    const due = prompt('Due date (YYYY-MM-DD)', task.dueDate || '');
    const priority = prompt('Priority (low|medium|high)', task.priority || 'medium');
    if (!due && !priority) return;
    try {
      const updated = await axios.patch(`http://localhost:4000/api/tasks/${task.id}`, { dueDate: due || task.dueDate, priority: priority || task.priority });
      // reload
      fetchTasks();
    } catch (err) { console.error(err); }
  }

  return (
    <div>
      <div className="card">
        <div className="header">
          <h3>Tasks</h3>
          <div>
            <input placeholder="New Task" value={title} onChange={e => setTitle(e.target.value)} />
            <select value={course} onChange={e => setCourse(e.target.value)} style={{marginLeft:8}}>
              <option value="General">General</option>
              <option value="Math">Math</option>
              <option value="Physics">Physics</option>
              <option value="Chemistry">Chemistry</option>
            </select>
            <button className="button" onClick={addTask} style={{marginLeft:8}}>Add</button>
          </div>
        </div>
        <div style={{marginTop:12}}>
            <div style={{display:'flex', gap:8}}>
              {['todo','inprogress','done'].map(column => (
                <div style={{flex:1}} key={column}>
                  <h4 style={{textTransform:'capitalize'}}>{column === 'todo' ? 'To Do' : column === 'inprogress' ? 'In Progress' : 'Done'}</h4>
                  {tasks.filter(t => t.status === column).map((t, i) => (
                    <div key={t.id} className="card">
                      <strong>{t.title}</strong>
                      <div><em>{t.course}</em> — {t.priority} {t.dueDate ? ` — Due: ${t.dueDate}` : ''}</div>
                      <div style={{marginTop:8}}>
                        <button className="button" onClick={() => toggleComplete(t)}>{t.completed ? 'Mark Incomplete' : 'Complete'}</button>
                        <button className="button" style={{marginLeft:8}} onClick={() => addToCalendar(t)}>Add to Calendar</button>
                        <button className="button" style={{marginLeft:8}} onClick={() => editTask(t)}>Edit</button>
                        {column !== 'todo' && <button className="button" style={{marginLeft:8}} onClick={() => moveTaskStatus(t, 'todo')}>Move to To Do</button>}
                        {column !== 'inprogress' && <button className="button" style={{marginLeft:8}} onClick={() => moveTaskStatus(t, 'inprogress')}>Move to In Progress</button>}
                        {column !== 'done' && <button className="button" style={{marginLeft:8}} onClick={() => moveTaskStatus(t, 'done')}>Move to Done</button>}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
        </div>
      </div>
    </div>
  );
}
  
