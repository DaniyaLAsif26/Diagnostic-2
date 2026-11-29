import { stroke } from '../styles/iconStroke'
import { label, fieldError, formAlert, submitButton, textButton, headingWrap, formWrap } from '../styles/authStyles'

const codeInput = 'w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-[0.5em] text-center text-2xl font-semibold tracking-[0.5em] text-slate-900 outline-none transition placeholder:text-slate-300 focus:border-brand-light focus:bg-white focus:ring-4 focus:ring-brand-light/15 aria-invalid:border-red-400 aria-invalid:bg-red-50/40 aria-invalid:focus:ring-red-500/15 short:py-2.5'

export default function VerifyCodeCard({ email, onVerified, onChangeEmail }) {

    const submitCode = (e) => {
        e.preventDefault()
        // TODO: call verifySignupCode({ email, code }) here and only move on once it succeeds
        onVerified()
    }

    return (
        <>
            <div className={headingWrap}>
                <span className="grid size-12 place-items-center rounded-2xl bg-brand-light/10 text-brand short:size-10">
                    <svg viewBox="0 0 24 24" {...stroke} className="size-6 short:size-5">
                        <rect x="2" y="4" width="20" height="16" rx="3" />
                        <path d="m3 6.5 9 6 9-6" />
                    </svg>
                </span>
                <h1 className="mt-4 text-2xl font-bold tracking-tight text-brand-dark sm:text-3xl short:mt-3">
                    Check your email
                </h1>
                <p className="mt-1.5 text-sm text-slate-500">
                    We sent a 6-digit code to{' '}
                    <span className="font-semibold text-slate-700">{email}</span>.
                    It expires in 10 minutes.
                </p>
            </div>

            <form noValidate onSubmit={submitCode} className={formWrap}>
                <div>
                    <label htmlFor="code" className={label}>Verification code</label>
                    <input
                        id="code"
                        name="code"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        placeholder="••••••"
                        aria-invalid="false"
                        className={codeInput}
                    />
                    {/* Field error:
                    <p role="alert" className={fieldError}>Enter the 6-digit code from the email</p> */}
                </div>

                {/* Server error (wrong or expired code):
                <p role="alert" className={formAlert}>Incorrect code</p> */}

                <button type="submit" className={submitButton}>
                    Verify email
                </button>

                <div className="flex items-center justify-between gap-3 text-sm">
                    <button
                        type="button"
                        onClick={onChangeEmail}
                        className="flex items-center gap-1.5 font-medium text-slate-500 transition hover:text-brand">
                        <svg viewBox="0 0 24 24" {...stroke} className="size-4">
                            <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
                        </svg>
                        Change email
                    </button>

                    {/* Disabled while the countdown runs; at 0 enable it and show "Resend code" */}
                    <button type="button" disabled className={textButton}>
                        Resend code in 60s
                    </button>
                </div>
            </form>

            <p className="mt-6 flex gap-2.5 rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-500 ring-1 ring-slate-200/70 short:mt-4">
                <svg viewBox="0 0 24 24" {...stroke} className="mt-px size-4 shrink-0 text-slate-400">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 11v5M12 8h.01" />
                </svg>
                Can't find it? Check your spam folder, or go back and make sure the email is correct.
            </p>
        </>
    )
}
