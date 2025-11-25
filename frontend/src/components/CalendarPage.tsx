import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function CalendarPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [title, setTitle] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');

  useEffect(() => { fetchEvents(); }, []);
  async function fetchEvents() { const res = await axios.get('http://localhost:4000/api/calendar'); setEvents(res.data); }

  async function addEvent() {
    const res = await axios.post('http://localhost:4000/api/calendar', { title, start, end });
    setEvents([res.data, ...events]);
    setTitle(''); setStart(''); setEnd('');
  }

  return (
    <div>
      <div className="card" style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <input placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} />
        <input placeholder="Start (YYYY-MM-DD)" value={start} onChange={e => setStart(e.target.value)} />
        <input placeholder="End (YYYY-MM-DD)" value={end} onChange={e => setEnd(e.target.value)} />
        <button className="button" onClick={addEvent}>Add</button>
      </div>

      <div className="card">
        <h4>Events</h4>
        <ul>
          {events.map(e => <li key={e.id}>{e.title} — {e.start}{e.end ? ` to ${e.end}` : ''}</li>)}
        </ul>
      </div>
    </div>
  );
}
