import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';

function secondsToTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export default function Timer() {
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState<'focus'|'break'>('focus');
  const [minutes, setMinutes] = useState(25);
  const [initialMinutes, setInitialMinutes] = useState(25);
  const [focusLength, setFocusLength] = useState(25);
  const [breakLength, setBreakLength] = useState(5);
  const [seconds, setSeconds] = useState(0);
  const [history, setHistory] = useState<any[]>([]);
  const timerRef = useRef<number | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => { setSeconds(0); setInitialMinutes(minutes); }, [minutes]);

  useEffect(() => {
    try {
      wsRef.current = new WebSocket('ws://localhost:4000');
      wsRef.current.onopen = () => console.log('WS connected');
      wsRef.current.onmessage = (ev) => { console.log('WS msg', ev.data); };
    } catch (err) { console.error('WS error', err); }
    return () => { if (wsRef.current) wsRef.current.close(); };
  }, []);

  useEffect(() => {
    if (isRunning) {
      timerRef.current = window.setInterval(() => {
        setSeconds(s => {
          if (s === 0) {
                if (minutes === 0) {
                  // session completed
                  endSession();
                  return 0;
                }
            setMinutes(m => m - 1);
            return 59;
          }
          return s - 1;
        });
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isRunning]);

  async function endSession() {
    setIsRunning(false);
    // send session to backend
    try {
      const lengthMin = initialMinutes;
      const res = await axios.post('http://localhost:4000/api/sessions', { lengthMin, type: mode, completed: true });
      setHistory(h => [res.data, ...h]);
      // broadcast via WS
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ event: 'session:complete', session: res.data }));
      }
    } catch (err) { console.error(err); }
    // switch mode
    setMode(mode === 'focus' ? 'break' : 'focus');
    setMinutes(mode === 'focus' ? breakLength : focusLength);
    setSeconds(0);
  }

  function toggle() { setIsRunning(r => !r); }
  function reset() { setIsRunning(false); setMinutes(25); setSeconds(0); setMode('focus'); }

  async function quickNote() {
    try {
      await axios.post('http://localhost:4000/api/notes', { title: 'Quick Note', content: 'Created during a session', subject: 'Quick' });
      alert('Quick note saved');
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div>
      <div className="card">
        <div className="header">
          <h3>{mode === 'focus' ? 'Focus Session' : 'Break'}</h3>
          <div>
            <button className="button" onClick={toggle}>{isRunning ? 'Pause' : 'Start'}</button>
            <button className="button" onClick={reset} style={{marginLeft:8}}>Reset</button>
            <button className="button" onClick={quickNote} style={{marginLeft:8}}>Quick Note</button>
          </div>
        </div>
        <div style={{fontSize:72, textAlign:'center', marginTop:12}}>{secondsToTime(minutes*60 + seconds)}</div>
        <div style={{marginTop:12}}>
          <label>Focus Length: </label>
          <input type="number" value={focusLength} onChange={e => setFocusLength(Number(e.target.value))} min={1} />
          <label style={{marginLeft:8}}>Break Length: </label>
          <input type="number" value={breakLength} onChange={e => setBreakLength(Number(e.target.value))} min={1} />
          <label>Minutes: </label>
          <input type="number" value={minutes} onChange={e => setMinutes(Number(e.target.value))} min={1} />
          <label style={{marginLeft:8}}>Mode:</label>
          <select value={mode} onChange={e => setMode(e.target.value as any)}>
            <option value="focus">Focus</option>
            <option value="break">Break</option>
          </select>
        </div>
      </div>

      <div className="card">
        <h4>Session History</h4>
        <ul>
          {history.map(s => <li key={s.id}>{s.type} — {s.lengthMin} min — {new Date(s.startAt).toLocaleString()}</li>)}
        </ul>
      </div>
    </div>
  );
}
