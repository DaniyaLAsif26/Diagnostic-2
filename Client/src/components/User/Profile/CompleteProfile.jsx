import { Navigate, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { toast } from 'sonner'

import LOGO from '../../../assets/logo.png'
import FormBackdrop from '../../Forms/styles/FormBackdrop'
import { textButton } from '../../Forms/styles/authStyles'
import ProfileForm from './ProfileForm'
import { selectUser, selectProfileComplete } from '../../../features/auth/authSlice'
import { useLogout } from '../../../hooks/useLogout'

export default function CompleteProfile() {

    const user = useSelector(selectUser)
    const profileComplete = useSelector(selectProfileComplete)
    const location = useLocation()
    const logout = useLogout()

    // Already complete, or just saved: carry on to the page they were heading to
    if (profileComplete) return <Navigate to={location.state?.from ?? '/'} replace />

    return (
        <div className="relative flex min-h-dvh items-center justify-center bg-slate-50 px-4 py-6 sm:py-10 short:py-3">
            <FormBackdrop />

            <section className="relative w-full max-w-lg rounded-2xl bg-white/95 p-6 shadow-2xl shadow-brand/10 ring-1 ring-slate-900/5 backdrop-blur sm:rounded-3xl sm:p-9 short:p-5 lg:max-w-4xl">
                {/* Logo above the heading on phones, beside it on wide screens */}
                <header className="lg:flex lg:items-center lg:gap-5">
                    <img src={LOGO} alt="Vision Diagnostic Centre" className="size-12 shrink-0 rounded-full short:size-10 lg:size-14" />

                    <div className="mt-6 short:mt-4 lg:mt-0 lg:short:mt-0">
                        <p className="text-xs font-semibold uppercase tracking-wider text-brand-light">One last step</p>
                        <h1 className="mt-1 text-2xl font-bold tracking-tight text-brand-dark sm:text-3xl">
                            Complete your profile
                        </h1>
                        <p className="mt-1.5 text-sm text-slate-500">
                            We need a few details for home sample collection and your reports.
                        </p>
                    </div>
                </header>

                <div className="mt-7 short:mt-5">
                    <ProfileForm
                        user={user}
                        mode="complete"
                        onSaved={() => toast.success('Profile saved')}
                    />
                </div>

                <p className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-500 short:mt-4 short:pt-4">
                    Signed in as <span className="font-medium text-slate-700">{user.email}</span>
                    {' · '}
                    <button type="button" onClick={logout} className={textButton}>Log out</button>
                </p>
            </section>
        </div>
    )
}
