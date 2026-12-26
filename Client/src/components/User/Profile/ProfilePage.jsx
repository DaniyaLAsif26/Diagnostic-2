import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { toast } from 'sonner'

import Icon from '../../Icon/Icon'
import HeaderBackdrop from '../../Header/HeaderBackdrop'
import HelpBanner from '../../Listing/HelpBanner'
import ProfileForm from './ProfileForm'
import { wrap } from '../../../constants/layout'
import { selectUser } from '../../../features/auth/authSlice'
import { exactAgeFrom, formatDob } from '../../../utils/profile'

const Card = ({ icon, title, hint, children }) => (
    <section className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-900/5">
        <header className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-light/10 text-brand">
                <Icon name={icon} className="size-4.5" />
            </span>
            <div>
                <h2 className="font-semibold text-brand-dark">{title}</h2>
                <p className="text-xs text-slate-500">{hint}</p>
            </div>
        </header>
        <div className="p-5 sm:p-6">{children}</div>
    </section>
)

const Detail = ({ label, className = '', children }) => (
    <div className={className}>
        <dt className="text-xs font-medium text-slate-500">{label}</dt>
        <dd className="mt-1 text-sm font-medium text-slate-900">
            {children || <span className="font-normal text-slate-400">Not added</span>}
        </dd>
    </div>
)

const quickLinks = [
    { to: '/bookings', icon: 'calendar', text: 'My bookings' },
    { to: '/my-packages', icon: 'package', text: 'My packages' },
]

const plural = (n, word) => `${word}${n === 1 ? '' : 's'}`

export default function ProfilePage() {

    const user = useSelector(selectUser)
    const [editing, setEditing] = useState(false)

    const exactAge = exactAgeFrom(user.dob)
    const initial = (user.name ?? user.email).charAt(0).toUpperCase()

    return (
        <section className="px-2 pb-8 pt-2 sm:px-4 sm:pt-4">
            <div className="relative isolate min-h-[70dvh] overflow-clip rounded-[1.75rem] bg-slate-50 ring-1 ring-slate-900/5 sm:rounded-[2.5rem]">
                <HeaderBackdrop />

                <div className={`${wrap} py-8 sm:py-10`}>
                    <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-brand-dark sm:text-3xl">My profile</h1>
                            <p className="mt-1 text-sm text-slate-500">Your details for bookings, home sample collection and reports.</p>
                        </div>

                        {!editing && (
                            <button
                                type="button"
                                onClick={() => setEditing(true)}
                                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-brand ring-1 ring-slate-200 transition hover:bg-slate-50 hover:ring-brand-light/40">
                                <Icon name="user" className="size-4" />
                                Edit profile
                            </button>
                        )}
                    </div>

                    <div className="mt-6 grid gap-5 lg:grid-cols-[19rem_minmax(0,1fr)] lg:items-start lg:gap-6">

                        {/* Account card */}
                        <aside className="overflow-hidden rounded-3xl bg-white shadow-xl shadow-brand/10 ring-1 ring-slate-900/5 lg:sticky lg:top-24">
                            <div className="relative overflow-hidden bg-linear-to-br from-brand-dark to-brand-light p-5 text-white">
                                <div aria-hidden="true" className="absolute -right-10 -top-10 size-36 rounded-full border border-white/10" />
                                <span className="grid size-14 place-items-center rounded-full bg-white/15 text-xl font-bold ring-1 ring-white/20">
                                    {initial}
                                </span>
                                <p className="mt-3 truncate text-lg font-bold tracking-tight">{user.name ?? 'Your account'}</p>
                                <p className="truncate text-sm text-white/70">{user.email}</p>

                                {exactAge && (
                                    <div className="relative mt-4 rounded-xl bg-white/10 p-3 ring-1 ring-white/15">
                                        <p className="text-[11px] font-semibold uppercase tracking-wider text-white/60">Age</p>
                                        <dl className="mt-1.5 grid grid-cols-3 divide-x divide-white/15 text-center">
                                            {[['year', exactAge.years], ['month', exactAge.months], ['day', exactAge.days]].map(([word, n]) => (
                                                <div key={word} className="flex flex-col-reverse">
                                                    <dt className="text-xs capitalize text-white/70">{plural(n, word)}</dt>
                                                    <dd className="text-xl font-bold leading-tight">{n}</dd>
                                                </div>
                                            ))}
                                        </dl>
                                    </div>
                                )}
                            </div>

                            <nav className="p-2">
                                {quickLinks.map(({ to, icon, text }) => (
                                    <Link
                                        key={to}
                                        to={to}
                                        className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-brand">
                                        <Icon name={icon} className="size-4 text-brand-light" />
                                        {text}
                                        <Icon name="chevron" className="ml-auto size-4 -rotate-90 text-slate-400" />
                                    </Link>
                                ))}
                            </nav>

                            <p className="flex items-start gap-2 border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
                                <Icon name="shield" className="size-4 shrink-0 text-emerald-600" />
                                Your details are only used for your bookings and reports.
                            </p>
                        </aside>

                        {/* Details, or the edit form - shown above the account card on small screens */}
                        <div className="order-first min-w-0 space-y-5 lg:order-none">
                            {editing ? (
                                <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5 sm:p-6">
                                    <ProfileForm
                                        user={user}
                                        mode="edit"
                                        onCancel={() => setEditing(false)}
                                        onSaved={() => {
                                            setEditing(false)
                                            toast.success('Profile updated')
                                        }}
                                    />
                                </section>
                            ) : (
                                <>
                                    <Card icon="user" title="Personal details" hint="Printed on your reports">
                                        <dl className="grid gap-5 sm:grid-cols-2">
                                            <Detail label="Full name">{user.name}</Detail>
                                            <Detail label="Email">{user.email}</Detail>
                                            <Detail label="Mobile number">{user.phone && `+91 ${user.phone}`}</Detail>
                                            <Detail label="Date of birth">{user.dob && formatDob(user.dob)}</Detail>
                                        </dl>
                                    </Card>

                                    <Card icon="home" title="Home collection address" hint="Where our staff visit to collect samples">
                                        <dl className="grid gap-5 sm:grid-cols-2">
                                            <Detail label="House / flat, street" className="sm:col-span-2">{user.addressLine1}</Detail>
                                            <Detail label="Area, landmark">{user.addressLine2}</Detail>
                                            <Detail label="Pincode">{user.pincode}</Detail>
                                        </dl>
                                    </Card>
                                </>
                            )}
                        </div>
                    </div>

                    <HelpBanner
                        title="Need help with a booking?"
                        text="Call us or send a message on WhatsApp and our team will help you."
                    />
                </div>
            </div>
        </section>
    )
}
