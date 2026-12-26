export const toDateInput = (dob) => dob ? dob.slice(0, 10) : ''

export const toProfileFormValues = (user) => ({
    name: user?.name ?? '',
    phone: user?.phone ?? '',
    dob: toDateInput(user?.dob),
    addressLine1: user?.addressLine1 ?? '',
    addressLine2: user?.addressLine2 ?? '',
    pincode: user?.pincode ?? '',
})

export const formatDob = (dob) =>
    new Date(dob).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
const daysInMonth = (year, month) => new Date(Date.UTC(year, month + 1, 0)).getUTCDate()

// Exact age as { years, months, days }
export const exactAgeFrom = (dob) => {
    if (!dob) return null
    const birth = new Date(dob)
    const now = new Date()
    const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())

    // Whole months lived, minus one if this month's "birthday" hasn't come yet
    let totalMonths = (now.getUTCFullYear() - birth.getUTCFullYear()) * 12 + (now.getUTCMonth() - birth.getUTCMonth())
    if (now.getUTCDate() < birth.getUTCDate()) totalMonths -= 1

    // Last month-birthday, moved to the month's last day when it's shorter (e.g. 31st -> 28 Feb)
    const year = birth.getUTCFullYear()
    const month = birth.getUTCMonth() + totalMonths
    const lastMonthBirthday = Date.UTC(year, month, Math.min(birth.getUTCDate(), daysInMonth(year, month)))

    return {
        years: Math.floor(totalMonths / 12),
        months: totalMonths % 12,
        days: Math.round((today - lastMonthBirthday) / 86400000),
    }
}
