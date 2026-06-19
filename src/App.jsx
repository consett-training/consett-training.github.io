import { useState } from 'react'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { useFirestoreData } from './hooks/useFirestoreData'
import { Icons } from './components/Icons'
import DashboardView from './views/DashboardView'
import ColleaguesView from './views/ColleaguesView'
import SettingsView from './views/SettingsView'
import TrainingTypesView from './views/TrainingTypesView'
import LoginView from './views/LoginView'
import AccessPendingView from './views/AccessPendingView'

function NavItem({ id, label, icon: Icon, active, onClick }) {
  return (
    <button
      onClick={() => onClick(id)}
      className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 w-full text-left font-medium text-sm ${
        active ? 'bg-black text-white shadow-md' : 'text-gray-500 hover:bg-gray-100 hover:text-black'
      }`}
    >
      <Icon /> {label}
    </button>
  )
}

function MainApp() {
  const { user, userRole, logout } = useAuth()
  const [view, setView] = useState('dashboard')

  const data = useFirestoreData()
  const { trainings, colleagues, departments, ready } = data

  const actions = {
    addTraining: data.addTraining,
    deleteTraining: data.deleteTraining,
    addColleague: data.addColleague,
    updateColleague: data.updateColleague,
    deleteColleague: data.deleteColleague,
    addTrainingRecord: data.addTrainingRecord,
    removeTrainingRecord: data.removeTrainingRecord,
    addDepartment: data.addDepartment,
    deleteDepartment: data.deleteDepartment,
  }

  const expiredCount = colleagues.reduce((count, c) =>
    count + (c.trainings ?? []).filter(t => t.expiryDate && new Date(t.expiryDate) < new Date()).length, 0)

  const nav = [
    { id: 'dashboard', label: 'Dashboard', icon: Icons.Dashboard },
    { id: 'colleagues', label: 'Colleagues', icon: Icons.Users },
    { id: 'training-types', label: 'Training Types', icon: Icons.Certificate },
    { id: 'settings', label: 'Configuration', icon: Icons.Settings },
  ]

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8f9fa]">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-gray-500">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-4 md:p-8 flex items-stretch">
      <div className="flex flex-col md:flex-row w-full max-w-[1400px] mx-auto bg-white rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.06)] overflow-hidden border border-gray-100 min-h-[calc(100vh-4rem)]">
        {/* Sidebar */}
        <nav className="w-full md:w-64 bg-gray-50/50 p-6 flex flex-col border-b md:border-b-0 md:border-r border-gray-100 shrink-0">
          <div className="mb-10 px-2 flex items-center gap-2.5">
            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center text-white font-bold text-xs">CT</div>
            <span className="font-bold tracking-tight text-lg">Consett Training</span>
          </div>

          <div className="flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-visible pb-2 md:pb-0">
            {nav.map(item => (
              <NavItem key={item.id} id={item.id} label={item.label} icon={item.icon} active={view === item.id} onClick={setView} />
            ))}
          </div>

          {expiredCount > 0 && (
            <div className="mt-6 hidden md:block">
              <div className="bg-red-50 border border-red-100 rounded-2xl p-4">
                <div className="flex items-center gap-2 text-red-600 mb-1">
                  <Icons.Alert />
                  <span className="text-sm font-semibold">{expiredCount} Expired</span>
                </div>
                <p className="text-xs text-red-500">Training records need renewal</p>
              </div>
            </div>
          )}

          <div className="mt-auto pt-6 hidden md:block">
            <div className="flex items-center gap-3 px-2">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-xs font-bold text-gray-600 shrink-0">
                {user?.email?.[0]?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-gray-800 truncate">{user?.email}</p>
                <p className="text-[10px] text-gray-400 capitalize">{userRole}</p>
              </div>
              <button onClick={logout} className="text-gray-400 hover:text-black transition-colors p-1" title="Sign out">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
                </svg>
              </button>
            </div>
          </div>
        </nav>

        {/* Main */}
        <main className="flex-1 p-6 md:p-10 overflow-y-auto bg-[#fafafa]">
          {view === 'dashboard' && <DashboardView colleagues={colleagues} trainings={trainings} departments={departments} />}
          {view === 'colleagues' && <ColleaguesView colleagues={colleagues} trainings={trainings} departments={departments} actions={actions} />}
          {view === 'training-types' && <TrainingTypesView trainings={trainings} colleagues={colleagues} />}
          {view === 'settings' && <SettingsView trainings={trainings} colleagues={colleagues} departments={departments} actions={actions} />}
        </main>
      </div>
    </div>
  )
}

function AuthGate() {
  const { user, userRole, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8f9fa]">
        <div className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!user) return <LoginView />
  if (userRole !== 'admin') return <AccessPendingView />
  return <MainApp />
}

export default function App() {
  return (
    <AuthProvider>
      <AuthGate />
    </AuthProvider>
  )
}
