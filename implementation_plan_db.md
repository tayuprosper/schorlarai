# Database Integration & Real Projects Data

This plan outlines the steps to replace the mock data in the Dashboard and Projects pages with real data fetched from your Supabase PostgreSQL database. We will also hook up the `NewProjectModal` so that new projects are actively saved to the database.

## User Review Required

> [!IMPORTANT]
> Since we are using Supabase, you will need to run a SQL command in your Supabase Dashboard's SQL Editor to create the `projects` table before we can fetch or insert data. The exact SQL script will be provided during execution.

## Proposed Changes

### Database Schema (Supabase SQL)

We will create a `projects` table with the following schema:
- `id`: UUID (Primary Key)
- `user_id`: UUID (Foreign Key to `auth.users`)
- `title`: Text
- `topic`: Text
- `style`: Text (Citation style, e.g., "APA 7th")
- `progress`: Integer (Default 0)
- `chapters`: Integer (Default 0)
- `citations`: Integer (Default 0)
- `status`: Text (Default 'active')
- `created_at`: Timestamp (Default now())
- `updated_at`: Timestamp (Default now())

Additionally, Row Level Security (RLS) will be enabled so users can only view and manage their own projects.

---

### Backend Logic

#### [NEW] `app/actions/projects.ts`
Create Server Actions for secure database operations:
- `getProjects()`: Fetches all projects belonging to the currently authenticated user.
- `createProject(data)`: Inserts a new project into the `projects` table for the current user and redirects them to the new project editor.

---

### Dashboard Page

#### [MODIFY] `app/(dashboard)/dashboard/page.tsx`
- Convert the component from a purely Client Component to handle Server-fetched data, or fetch the data within a `useEffect` if keeping it as a Client Component. Given Next.js 14 conventions, it's best to fetch projects on the server and pass them down as initial data, or use a Server Component for the layout and pass the data to a Client Component for interactivity.
- Update the `mockProjects` mapping to use the real `projects` data fetched from Supabase.
- Update `NewProjectModal` to call the `createProject` Server Action when a user submits a new project via the "Start from Scratch" flow.

---

### Projects Page

#### [MODIFY] `app/(dashboard)/projects/page.tsx`
- Similar to the Dashboard, update this page to fetch and display the real `projects` list from the database using our new Server Actions.
- Ensure the search and filter functionalities work correctly with the real data.

## Verification Plan

### Automated/Manual Verification
- I will provide the SQL schema for you to run in Supabase.
- We will manually test the "Start from Scratch" flow in the `NewProjectModal` to verify a project is inserted into Supabase.
- We will verify that the Dashboard and Projects pages display the newly created project with its correct status, title, and topic.
