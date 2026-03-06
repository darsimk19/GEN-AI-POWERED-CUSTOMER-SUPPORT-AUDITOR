# Agile Methodology Implementation Plan

## Backend - Database Models
- [ ] Add Sprint, Epic, BacklogItem, Task models to backend/app/db/models.py

## Backend - Schemas
- [ ] Create backend/app/schemas/agile.py with Pydantic models

## Backend - Routers
- [ ] Create backend/app/routers/sprints.py - Sprint CRUD operations
- [ ] Create backend/app/routers/backlog.py - Backlog management
- [ ] Create backend/app/routers/tickets.py - Task/Ticket management
- [ ] Update backend/app/routers/__init__.py

## Backend - Main
- [ ] Register new routers in backend/app/main.py

## Frontend - Pages
- [ ] Create frontend/src/pages/Sprints.jsx
- [ ] Create frontend/src/pages/Backlog.jsx
- [ ] Create frontend/src/pages/Tickets.jsx

## Frontend - Navigation
- [ ] Update frontend/src/components/Sidebar.jsx with new nav items
- [ ] Update frontend/src/App.jsx with new routes

## GitHub Upload
- [ ] Initialize git repository
- [ ] Create GitHub repository
- [ ] Push code to GitHub
