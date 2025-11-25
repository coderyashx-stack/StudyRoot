# StudyRoot — All-in-one Student Productivity App

StudyRoot is an MVP for an all-in-one student productivity app that combines core features of Forest (focus timer & gamification) and Notion (notes & organization) in a single workspace.

Key features (MVP):
- Focus Timer (Pomodoro) with customizable intervals and optional gamification (grow virtual tree and earn rewards)
- Task Management with list and Kanban views, due dates, priority, reminders and grouping by course
- Note-Taking module with a rich text editor and quick note creation
- Calendar Integration (unified view for deadlines, classes & study sessions)
- Basic analytics: total productive hours, streaks, and weekly progress

This repo contains a simple express backend and a Vite/React frontend.

## Quick setup (development)

1. Install dependencies for both backend and frontend:

```bash
# Root directory
cd /workspaces/StudyRoot

# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

2. Run both services in parallel (two terminals):

```bash
# Terminal 1 - start backend
cd /workspaces/StudyRoot/backend
npm start

# Terminal 2 - start frontend
cd /workspaces/StudyRoot/frontend
npm start
```

3. Open the frontend: http://localhost:5173 (default Vite port)

## Notes
- The backend uses a simple JSON store (lowdb) at `backend/src/data/db.json`. This is sufficient for local testing and rapid prototyping.
- Forward planning: Replace lowdb with a relational database (Postgres or SQLite + an ORM such as Prisma) for production.

## Next steps
- Add authentication
- Add WebSocket for real-time sync between devices
- Implement better data persistence with a managed database & migrations

This is an MVP; features and UI will be iterated on as needed.

## Quick API examples
Use these commands to exercise the APIs while developing/testing.

Create a task:
```bash
curl -s -X POST http://localhost:4000/api/tasks -H "Content-Type: application/json" -d '{"title":"Practice calculus","description":"Chapter 4","priority":"high","course":"Math"}' | jq
```

Create a note:
```bash
curl -s -X POST http://localhost:4000/api/notes -H "Content-Type: application/json" -d '{"title":"Note 1","content":"My notes","subject":"Physics"}' | jq
```

Create a completed focus session (simulates finishing a Pomodoro):
```bash
curl -s -X POST http://localhost:4000/api/sessions -H "Content-Type: application/json" -d '{"lengthMin":25,"type":"focus","completed":true}' | jq
```

Response and state:
```bash
curl -s http://localhost:4000/api/gamification | jq
curl -s http://localhost:4000/api/analytics | jq
```

## Known limitations (MVP)
- No persistent authentication / multi-user support yet. The backend stores a `local` dummy user in `db.json`.
- Notes are plain text (textarea) for now; we removed heavy editors to keep the prototype lightweight.
- Calendar is a simple events list; drag-and-drop calendar and TL features are possible improvements.
- Kanban is simplified to buttons to move statuses — can be upgraded to DnD components.

## Next suggested improvements
- Add proper authentication (JWT + user accounts) and secure persisted DB
- Add better state synchronization across devices using WebSockets and a server-side session store
- Replace textarea with a full rich-text editor (Quill or TipTap) and add offline/local storage
- Add mobile/web responsiveness, desktop app wrapper (Electron) and mobile sync