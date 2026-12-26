import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectAuthStatus, selectProfileComplete } from '../features/auth/authSlice'

export default function RequireProfile() {
    const status = useSelector(selectAuthStatus)
    const profileComplete = useSelector(selectProfileComplete)
    const location = useLocation()

    if (status === 'loading') return <p className="p-6 text-sm text-slate-500">Loading...</p>

    if (!profileComplete) {
        return <Navigate to="/complete-profile" replace state={{ from: location }} />
    }

    return <Outlet />
}