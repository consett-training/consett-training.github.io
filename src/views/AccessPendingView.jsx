import { useAuth } from '../contexts/AuthContext'

export default function AccessPendingView() {
  const { user, logout } = useAuth()

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8f9fa] p-4">
      <div className="w-full max-w-sm text-center">
        <div className="flex items-center gap-3 mb-10 justify-center">
          <div className="w-9 h-9 bg-black rounded-xl flex items-center justify-center text-white font-bold text-sm">CT</div>
          <span className="font-bold tracking-tight text-xl">Consett Training</span>
        </div>

        <div className="bg-white border border-gray-100 rounded-[2rem] p-10 shadow-sm">
          {/* Pending icon */}
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
          </div>

          <h1 className="text-2xl font-bold mb-2">Access Pending</h1>
          <p className="text-sm text-gray-500 mb-2">
            Your account has been created successfully.
          </p>
          <p className="text-sm text-gray-500 mb-8">
            An administrator needs to grant you access before you can use the system.
            Please contact your manager.
          </p>

          <div className="bg-gray-50 rounded-2xl px-5 py-3 text-sm text-gray-600 mb-8 border border-gray-100">
            Signed in as <span className="font-semibold text-black">{user?.email}</span>
          </div>

          <button
            onClick={logout}
            className="w-full py-2.5 bg-white text-black border border-gray-200 rounded-xl font-medium text-sm hover:border-black hover:bg-gray-50 active:scale-95 transition-all"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  )
}
