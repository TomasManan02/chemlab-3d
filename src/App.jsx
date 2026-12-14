import { Routes, Route } from 'react-router-dom'
import { ProgressProvider } from './state/ProgressProvider.jsx'
import { LabProvider } from './state/LabProvider.jsx'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Lab from './pages/Lab.jsx'
import Experiments from './pages/Experiments.jsx'
import ExperimentDetail from './pages/ExperimentDetail.jsx'
import Equipment from './pages/Equipment.jsx'
import Chemicals from './pages/Chemicals.jsx'
import PeriodicTable from './pages/PeriodicTable.jsx'
import Molecules from './pages/Molecules.jsx'
import Reactions from './pages/Reactions.jsx'
import Library from './pages/Library.jsx'
import Notebook from './pages/Notebook.jsx'
import Safety from './pages/Safety.jsx'
import Teacher from './pages/Teacher.jsx'
import Progress from './pages/Progress.jsx'
import Assistant from './pages/Assistant.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  return (
    <ProgressProvider>
      <LabProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/lab" element={<Lab />} />
            <Route path="/experiments" element={<Experiments />} />
            <Route path="/experiments/:id" element={<ExperimentDetail />} />
            <Route path="/reactions" element={<Reactions />} />
            <Route path="/equipment" element={<Equipment />} />
            <Route path="/chemicals" element={<Chemicals />} />
            <Route path="/library" element={<Library />} />
            <Route path="/periodic-table" element={<PeriodicTable />} />
            <Route path="/molecules" element={<Molecules />} />
            <Route path="/notebook" element={<Notebook />} />
            <Route path="/safety" element={<Safety />} />
            <Route path="/assistant" element={<Assistant />} />
            <Route path="/teacher" element={<Teacher />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </LabProvider>
    </ProgressProvider>
  )
}
