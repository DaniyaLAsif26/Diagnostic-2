import { stroke } from '../styles/iconStroke'
import { input, fieldIcon, label, fieldError, formAlert, submitButton, headingWrap, formWrap } from '../styles/authStyles'

const LockIcon = () => (
    <svg viewBox="0 0 24 24" {...stroke} className={fieldIcon}>
        <rect x="4" y="10" width="16" height="11" rx="2.5" />
        <path d="M8 10V7a4 4 0 1 1 8 0v3" />
    </svg>
)

/** Signup step 3: choose a password. Markup only - add the form logic. */
export default function SetPasswordCard({ email, onDone, onRestart }) {

    const submitPassword = (e) => {
        e.preventDefault()
        // TODO: call completeSignup(password) here; onDone() on 201, show the expired alert on 401
        onDone()
    }

    return (
        <>
            <div className={headingWrap}>
                <p className="flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                    <svg viewBox="0 0 24 24" {...stroke} strokeWidth={2.4} className="size-3.5">
                        <path d="m5 12.5 4.5 4.5L19 7.5" />
                    </svg>
                    Email verified
                </p>
                <h1 className="mt-4 text-2xl font-bold tracking-tight text-brand-dark sm:text-3xl short:mt-3">
                    Set your password
                </h1>
                <p className="mt-1.5 text-sm text-slate-500">
                    Last step for{' '}
                    <span className="font-semibold text-slate-700">{email}</span>.
                    Choose a password to finish creating your account.
                </p>
            </div>

            <form noValidate onSubmit={submitPassword} className={formWrap}>
                {/* Lets password managers save the new password against this email */}
                <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />

                <div>
                    <label htmlFor="password" className={label}>Password</label>
                    <div className="relative">
                        <input
                            id="password"
                            name="password"
                            type="password"
                            autoComplete="new-password"
                            placeholder="Create a password"
                            aria-invalid="false"
                            className={`${input} pr-12`}
                        />
                        <LockIcon />
                        {/* Show/hide toggle - add the slash path when the password is visible */}
                        <button
                            type="button"
                            aria-label="Show password"
                            className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-brand">
                            <svg viewBox="0 0 24 24" {...stroke} className="size-4.5">
                                <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z" />
                                <circle cx="12" cy="12" r="3" />
                            </svg>
                        </button>
                    </div>
                    <p className="mt-1.5 pl-1 text-xs text-slate-500">Use at least 8 characters.</p>
                    {/* Field error (replaces the hint above):
                    <p role="alert" className={fieldError}>Password must be at least 8 characters</p> */}
                </div>

                <div>
                    <label htmlFor="confirmPassword" className={label}>Confirm password</label>
                    <div className="relative">
                        <input
                            id="confirmPassword"
                            name="confirmPassword"
                            type="password"
                            autoComplete="new-password"
                            placeholder="Re-enter your password"
                            aria-invalid="false"
                            className={`${input} pr-4`}
                        />
                        <LockIcon />
                    </div>
                    {/* Field error:
                    <p role="alert" className={fieldError}>Passwords don't match</p> */}
                </div>

                {/* Server error, e.g. the 15 minutes to set a password ran out:
                <p role="alert" className={formAlert}>
                    Your verification has expired. Please start again.{' '}
                    <button type="button" onClick={onRestart} className="font-semibold underline">Start again</button>
                </p> */}

                <button type="submit" className={submitButton}>
                    Create account
                </button>
            </form>
        </>
    )
}
