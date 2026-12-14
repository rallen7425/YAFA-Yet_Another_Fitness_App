import { Route, Routes } from 'react-router'
import { AppShell } from './components/AppShell.tsx'
import { Home } from './screens/home/Home.tsx'
import { WorkoutsList } from './screens/workouts/WorkoutsList.tsx'
import { TemplateEditor } from './screens/workouts/TemplateEditor.tsx'
import { History } from './screens/history/History.tsx'
import { WorkoutLog } from './screens/workout/WorkoutLog.tsx'
import { NotFound } from './screens/NotFound.tsx'

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Home />} />
        <Route path="workouts" element={<WorkoutsList />} />
        <Route path="workouts/new" element={<TemplateEditor />} />
        <Route path="workouts/:id" element={<TemplateEditor />} />
        <Route path="workout" element={<WorkoutLog />} />
        <Route path="history" element={<History />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
