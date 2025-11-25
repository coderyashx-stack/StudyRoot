import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import TreeBoard from './TreeBoard';

export default function Dashboard() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [gam, setGam] = useState<any>(null);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => { fetchAnalytics(); fetchGam(); connectWS(); }, []);
  async function fetchAnalytics() { const res = await axios.get('http://localhost:4000/api/analytics'); setAnalytics(res.data); }
  async function fetchGam() { const res = await axios.get('http://localhost:4000/api/gamification'); setGam(res.data); }

  function connectWS() {
    try {
      wsRef.current = new WebSocket('ws://localhost:4000');
      wsRef.current.onopen = () => console.log('WS connected');
      wsRef.current.onmessage = (ev) => {
        try {
          const data = JSON.parse(ev.data);
          if (data.event === 'session:complete') {
            fetchAnalytics();
            fetchGam();
          }
        } catch (err) { console.error(err); }
      };
    } catch (err) { console.error('WS error', err); }
  }

  return (
    <div>
      <div className="card header">
        <h2>Welcome</h2>
      </div>
      <div className="card">
        <h3>Analytics</h3>
        {analytics ? (
          <div>
            <div>Total Productive Minutes: {analytics.totalMinutes}</div>
            <div>Total Hours: {analytics.totalHours}</div>
            <div>Streak: {analytics.streak}</div>
            <div>Weekly:</div>
            <ul>
              {analytics.weekly.map((d: any) => <li key={d.day}>{d.day}: {d.minutes} min</li>)}
            </ul>
            <div style={{marginTop:12}}>
              <h4>Gamification</h4>
              {gam ? (
                <div>
                  <div>Points: {gam.points}</div>
                  <div>Trees grown: {gam.trees}</div>
                </div>
              ) : 'Loading...'}
            </div>
            <div style={{marginTop:12}}>
              <TreeBoard trees={gam?.trees || 0} />
              <div style={{marginTop:8}}>
                <button className="button" onClick={async () => { try { const res = await axios.post('http://localhost:4000/api/gamification/redeem', { cost: 1 }); fetchGam(); alert('Redeem success!'); } catch (err) { alert('Not enough points'); } }}>Redeem 1 Point</button>
              </div>
            </div>
          </div>
        ) : <div>Loading...</div>}
      </div>

      <div className="card">
        <h3>Quick Actions</h3>
        <div style={{display:'flex', gap:8}}>
          <a href="/timer" className="button">Start Focus Session</a>
          <a href="/notes" className="button">New Note</a>
          <a href="/tasks" className="button">Add Task</a>
        </div>
      </div>
    </div>
  );
}
