import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function NotesPage() {
  const [notes, setNotes] = useState<any[]>([]);
  const [selected, setSelected] = useState<any | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  useEffect(() => { fetchNotes(); }, []);
  async function fetchNotes() { const res = await axios.get('http://localhost:4000/api/notes'); setNotes(res.data); }

  async function saveNote() {
    if (selected) {
      const res = await axios.patch(`http://localhost:4000/api/notes/${selected.id}`, { title, content });
      setNotes(notes.map(n => n.id === res.data.id ? res.data : n));
      setSelected(res.data);
    } else {
      const res = await axios.post('http://localhost:4000/api/notes', { title, content, subject: 'General' });
      setNotes([res.data, ...notes]);
      setSelected(res.data);
    }
  }

  function editNote(note: any) { setSelected(note); setTitle(note.title); setContent(note.content || ''); }

  return (
    <div style={{display:'flex', gap:12}}>
      <div style={{width:320}}>
        <div className="card">
          <h3>Notes</h3>
          <ul>
            {notes.map(n => (
              <li key={n.id}><a href="#" onClick={(e) => { e.preventDefault(); editNote(n); }}>{n.title}</a></li>
            ))}
          </ul>
        </div>
      </div>
      <div style={{flex:1}}>
        <div className="card">
          <input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} style={{width:'100%', marginBottom:8}} />
          <textarea value={content} onChange={(e) => setContent(e.target.value)} style={{width:'100%', height: 300}} />
          <div style={{marginTop:8, textAlign:'right'}}>
            <button className="button" onClick={saveNote}>Save</button>
          </div>
        </div>
      </div>
    </div>
  );
}
