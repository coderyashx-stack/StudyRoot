import React from 'react';
import { Link, Routes, Route } from 'react-router-dom';
import Timer from './components/Timer';
import TasksPage from './components/TasksPage';
import NotesPage from './components/NotesPage';
import CalendarPage from './components/CalendarPage';
import Dashboard from './components/Dashboard';

export default function App() {
  return (
    <div className="app">
      <aside className="sidebar">
        <h2>StudyRoot</h2>
        <nav>
          <Link to="/">Dashboard</Link>
          <Link to="/timer">Timer</Link>
          <Link to="/tasks">Tasks</Link>
          <Link to="/notes">Notes</Link>
          <Link to="/calendar">Calendar</Link>
        </nav>
      </aside>
      <main className="main">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/timer" element={<Timer />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/notes" element={<NotesPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
        </Routes>
      </main>
    </div>
  );
}
