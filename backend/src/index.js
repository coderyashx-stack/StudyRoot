const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
// Use a tiny JSON file helper for storage to avoid issues with lowdb exports in this dev environment
const shortid = require('shortid');
const WebSocket = require('ws');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const dbFile = path.join(__dirname, '..', 'data', 'db.json');
function readDB() {
  try {
    const raw = fs.readFileSync(dbFile, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    const init = { users: [], tasks: [], notes: [], sessions: [], calendar: [] };
    fs.mkdirSync(path.dirname(dbFile), { recursive: true });
    fs.writeFileSync(dbFile, JSON.stringify(init, null, 2));
    return init;
  }
}

function writeDB(data) {
  fs.writeFileSync(dbFile, JSON.stringify(data, null, 2));
}

// WebSocket server for live timer updates
const wss = new WebSocket.Server({ noServer: true });

wss.on('connection', function connection(ws) {
  ws.on('message', function message(data) {
    try {
      const event = JSON.parse(data);
      // Broadcast to all clients
      wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) client.send(JSON.stringify(event));
      });
    } catch (err) {
      console.error('Invalid JSON message', err);
    }
  });
});

// Simple health check
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// Tasks API
app.get('/api/tasks', async (req, res) => {
  const db = readDB();
  res.json(db.tasks);
});

app.post('/api/tasks', async (req, res) => {
  const { title, description, dueDate, priority, course, status } = req.body;
  const task = { id: shortid.generate(), title, description, dueDate, priority: priority || 'medium', course: course || '', status: status || 'todo', completed: false, createdAt: new Date().toISOString() };
  const db = readDB();
  db.tasks.push(task);
  writeDB(db);
  res.json(task);
});

app.patch('/api/tasks/:id', async (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const idx = db.tasks.findIndex(t => t.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  db.tasks[idx] = { ...db.tasks[idx], ...req.body };
  writeDB(db);
  res.json(db.tasks[idx]);
});

// Notes API
app.get('/api/notes', async (_req, res) => {
  const db = readDB();
  res.json(db.notes);
});

app.post('/api/notes', async (req, res) => {
  const { title, content, subject } = req.body;
  const note = { id: shortid.generate(), title: title || 'Untitled', content: content || '', subject: subject || 'General', createdAt: new Date().toISOString() };
  const db = readDB();
  db.notes.push(note);
  writeDB(db);
  res.json(note);
});

app.patch('/api/notes/:id', async (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const idx = db.notes.findIndex(n => n.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  db.notes[idx] = { ...db.notes[idx], ...req.body };
  writeDB(db);
  res.json(db.notes[idx]);
});

// Sessions (timer) API
app.post('/api/sessions', async (req, res) => {
  const { lengthMin, type, completed } = req.body; // type: 'focus' or 'break'
  const session = { id: shortid.generate(), lengthMin, type, completed: !!completed, startAt: new Date().toISOString() };
  const db = readDB();
  db.sessions.push(session);
  // Gamification: increase points for completed focus sessions
  if (session.type === 'focus' && session.completed) {
    db.users[0] ||= { id: 'local', points: 0, trees: 0 };
    db.users[0].points = (db.users[0].points || 0) + Math.max(1, Math.floor(lengthMin / 25));
    // Grow tree every 4 focus sessions
    const focusCount = db.sessions.filter(s => s.type === 'focus' && s.completed).length;
    if (focusCount % 4 === 0) db.users[0].trees = (db.users[0].trees || 0) + 1;
  }
  writeDB(db);
  res.json(session);
});

app.get('/api/sessions', async (_req, res) => {
  const db = readDB();
  res.json(db.sessions);
});

// Analytics
app.get('/api/analytics', async (_req, res) => {
  const db = readDB();
  const sessions = db.sessions || [];
  const totalMinutes = sessions.filter(s => s.type === 'focus' && s.completed).reduce((sum, s) => sum + (s.lengthMin || 0), 0);
  const totalHours = (totalMinutes / 60).toFixed(2);
  const streak = calculateStreak(sessions);
  const weekly = weeklyProgress(sessions);
  res.json({ totalMinutes, totalHours, streak, weekly });
});

// Gamification endpoints
app.get('/api/gamification', async (_req, res) => {
  const db = readDB();
  db.users[0] ||= { id: 'local', points: 0, trees: 0 };
  res.json(db.users[0]);
});

app.post('/api/gamification/redeem', async (req, res) => {
  const { cost } = req.body;
  const db = readDB();
  db.users[0] ||= { id: 'local', points: 0, trees: 0 };
  if (db.users[0].points >= cost) {
    db.users[0].points -= cost;
    writeDB(db);
    res.json({ success: true, points: db.users[0].points });
  } else res.status(400).json({ success: false, message: 'Not enough points' });
});

function calculateStreak(sessions) {
  // Count number of consecutive days with at least one completed focus session
  const days = new Set();
  sessions.filter(s => s.type === 'focus' && s.completed).forEach(s => {
    days.add(new Date(s.startAt).toDateString());
  });
  // For simplicity, approximate streak by counting unique days — real streak should check consecutive days
  return days.size;
}

function weeklyProgress(sessions) {
  // Return array of { day: 'Mon', minutes: N }
  const now = new Date();
  const res = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const dayStr = d.toLocaleDateString('en-US', { weekday: 'short' });
    const dayISO = d.toISOString().slice(0, 10);
    const minutes = sessions.filter(s => s.type === 'focus' && s.completed && s.startAt.slice(0, 10) === dayISO).reduce((sum, s) => sum + (s.lengthMin || 0), 0);
    res.push({ day: dayStr, minutes });
  }
  return res;
}

// Calendar API
app.get('/api/calendar', async (req, res) => {
  const db = readDB();
  res.json(db.calendar);
});

app.post('/api/calendar', async (req, res) => {
  const { title, start, end, type, tasks } = req.body;
  const event = { id: shortid.generate(), title, start, end, type: type || 'event', tasks: tasks || [] };
  const db = readDB();
  db.calendar.push(event);
  writeDB(db);
  res.json(event);
});

// HTTP server with WebSocket upgrade
const server = app.listen(4000, () => console.log('Backend running on http://localhost:4000'));

server.on('upgrade', function upgrade(request, socket, head) {
  wss.handleUpgrade(request, socket, head, function done(ws) {
    wss.emit('connection', ws, request);
  });
});
