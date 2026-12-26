import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import Icon from '../../Icon/Icon'
import { useLogout } from '../../../hooks/useLogout'

const item = 'flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-brand'

// Account icon with a dropdown, shown to logged-in users
export default function UserMenu() {
    const logout = useLogout()
    const navigate = useNavigate()
    const [open, setOpen] = useState(false)
    const menuRef = useRef(null)

    // Close on a click outside or on Escape
    useEffect(() => {
        if (!open) return

        const onPointerDown = (e) => { if (!menuRef.current.contains(e.target)) setOpen(false) }
        const onKeyDown = (e) => { if (e.key === 'Escape') setOpen(false) }

        document.addEventListener('pointerdown', onPointerDown)
        document.addEventListener('keydown', onKeyDown)

        return () => {
            document.removeEventListener('pointerdown', onPointerDown)
            document.removeEventListener('keydown', onKeyDown)
        }
    }, [open])

    // Hover works with a mouse only. On touch screens a tap opens and closes the menu
    const onHover = (value) => (e) => { if (e.pointerType === 'mouse') setOpen(value) }
    const onClick = (e) => setOpen(e.nativeEvent.pointerType === 'mouse' ? true : (wasOpen) => !wasOpen)

    return (
        <div
            ref={menuRef}
            className="relative"
            onPointerEnter={onHover(true)}
            onPointerLeave={onHover(false)}
            onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}
        >
            <button
                type="button"
                onClick={onClick}
                aria-label="Account menu"
                aria-expanded={open}
                className="grid size-10 place-items-center text-brand transition hover:text-brand-light"
            >
                <Icon name="user" className="size-6.5" />
            </button>

            {open && (
                // Padding instead of a margin, so the pointer can reach the menu without leaving it
                <div className="absolute right-0 top-full z-50 w-52 pt-2">
                    <div className="rounded-2xl bg-white p-2 shadow-xl shadow-brand/10 ring-1 ring-slate-900/5">
                        <button type="button" onClick={() => { setOpen(false); navigate('/profile') }} className={item}>
                            <Icon name="user" className="size-4" />My Profile
                        </button>
                        {/* No bookings page yet: link this once it exists */}
                        <button type="button" onClick={() => setOpen(false)} className={item}>
                            <Icon name="calendar" className="size-4" />My Bookings
                        </button>
                        <div className="mt-1 border-t border-slate-100 pt-1">
                            <button type="button" onClick={() => { setOpen(false); logout() }} className={item}>
                                <Icon name="arrow" className="size-4" />Logout
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
