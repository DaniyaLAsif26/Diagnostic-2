import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectUser, selectAuthStatus } from '../features/auth/authSlice'

// <RequireAuth />            any logged-in user
// <RequireAuth role="ADMIN" /> admins only
export default function RequireAuth({ role }) {
    const user = useSelector(selectUser)
    const status = useSelector(selectAuthStatus)
    const location = useLocation()

    if (status === 'loading') return <p className="p-6 text-sm text-slate-500">Loading...</p>
    if (status === 'error') return <p className="p-6 text-sm text-red-600">Can't reach the server. Please reload.</p>

    if (!user) return <Navigate to="/login" replace state={{ from: location }} />
    if (role && user.role !== role) return <Navigate to="/" replace />

    return <Outlet />
}