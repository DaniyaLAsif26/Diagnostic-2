import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import { label, fieldError, formAlert, submitButton, plainInput } from '../../Forms/styles/authStyles'
import { profileSchema } from '../../../schemas/profileSchema'
import { toProfileFormValues } from '../../../utils/profile'
import { useUpdateProfile } from '../../../hooks/useUpdateProfile'
import Icon from '../../Icon/Icon'
import { errorMessage } from '../../../utils/errorMessage'

const today = new Date().toISOString().slice(0, 10)

const FieldError = ({ e }) => e && <p role="alert" className={fieldError}>{e.message}</p>

const Group = ({ icon, title, children }) => (
    <fieldset className="min-w-0 space-y-5">
        <legend className="mb-4 flex items-center gap-2 text-sm font-semibold text-brand-dark">
            <span className="grid size-7 place-items-center rounded-lg bg-brand-light/10 text-brand">
                <Icon name={icon} className="size-3.5" />
            </span>
            {title}
        </legend>
        {children}
    </fieldset>
)

export default function ProfileForm({ user, mode = 'edit', onSaved, onCancel }) {

    const { mutateAsync: saveProfile } = useUpdateProfile()

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting, isDirty }
    } = useForm({
        resolver: zodResolver(profileSchema),
        mode: 'onBlur',
        defaultValues: toProfileFormValues(user),
    })

    const submitProfile = async (data) => {
        try {
            const saved = await saveProfile(data)
            onSaved?.(saved)
        }
        catch (err) {
            if (err.response?.status === 409) {
                setError('phone', { message: errorMessage(err) }, { shouldFocus: true })
            }
            else {
                setError('root', { message: errorMessage(err) })
            }
        }
    }

    const isEdit = mode === 'edit'

    return (
        <form noValidate onSubmit={handleSubmit(submitProfile)} className="@container space-y-6">
            {/* Groups stack on narrow screens and sit side by side when the form has room */}
            <div className="grid gap-6 @3xl:grid-cols-2 @3xl:gap-8">
                <Group icon="user" title="Personal details">
                    <div>
                        <label htmlFor="name" className={label}>Full name</label>
                        <input
                            {...register('name')}
                            id="name"
                            autoComplete="name"
                            placeholder="As it should appear on reports"
                            aria-invalid={errors.name ? 'true' : 'false'}
                            className={plainInput}
                        />
                        <FieldError e={errors.name} />
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                            <label htmlFor="phone" className={label}>Mobile number</label>
                            <div className="relative">
                                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-slate-500">+91</span>
                                <input
                                    {...register('phone')}
                                    id="phone"
                                    type="tel"
                                    inputMode="numeric"
                                    autoComplete="tel-national"
                                    maxLength={10}
                                    placeholder="9876543210"
                                    aria-invalid={errors.phone ? 'true' : 'false'}
                                    className={`${plainInput} pl-12`}
                                />
                            </div>
                            <FieldError e={errors.phone} />
                        </div>

                        <div>
                            <label htmlFor="dob" className={label}>Date of birth</label>
                            <input
                                {...register('dob')}
                                id="dob"
                                type="date"
                                autoComplete="bday"
                                max={today}
                                aria-invalid={errors.dob ? 'true' : 'false'}
                                className={plainInput}
                            />
                            <FieldError e={errors.dob} />
                        </div>
                    </div>
                </Group>

                <div className="border-t border-slate-100 pt-6 @3xl:border-l @3xl:border-t-0 @3xl:pl-8 @3xl:pt-0">
                    <Group icon="home" title="Home collection address">
                        <div>
                            <label htmlFor="addressLine1" className={label}>House / flat, street</label>
                            <input
                                {...register('addressLine1')}
                                id="addressLine1"
                                autoComplete="address-line1"
                                placeholder="23-1-693, Main Road"
                                aria-invalid={errors.addressLine1 ? 'true' : 'false'}
                                className={plainInput}
                            />
                            <FieldError e={errors.addressLine1} />
                        </div>

                        <div className="grid gap-5 sm:grid-cols-[1fr_10rem]">
                            <div>
                                <label htmlFor="addressLine2" className={label}>
                                    Area, landmark <span className="font-normal text-slate-400">(optional)</span>
                                </label>
                                <input
                                    {...register('addressLine2')}
                                    id="addressLine2"
                                    autoComplete="address-line2"
                                    placeholder="Near Fire Station"
                                    aria-invalid={errors.addressLine2 ? 'true' : 'false'}
                                    className={plainInput}
                                />
                                <FieldError e={errors.addressLine2} />
                            </div>

                            <div>
                                <label htmlFor="pincode" className={label}>Pincode</label>
                                <input
                                    {...register('pincode')}
                                    id="pincode"
                                    inputMode="numeric"
                                    autoComplete="postal-code"
                                    maxLength={6}
                                    placeholder="500002"
                                    aria-invalid={errors.pincode ? 'true' : 'false'}
                                    className={plainInput}
                                />
                                <FieldError e={errors.pincode} />
                            </div>
                        </div>
                    </Group>
                </div>
            </div>

            {errors.root && <p role="alert" className={formAlert}>{errors.root.message}</p>}

            <div className={isEdit ? 'flex flex-col-reverse gap-3 sm:flex-row sm:justify-end' : '@3xl:flex @3xl:justify-end'}>
                {isEdit && (
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isSubmitting}
                        className="rounded-xl px-5 py-3 text-sm font-semibold text-slate-600 ring-1 ring-slate-200 transition hover:bg-slate-50 hover:text-brand disabled:opacity-60">
                        Cancel
                    </button>
                )}

                <button
                    type="submit"
                    disabled={isSubmitting || (isEdit && !isDirty)}
                    className={isEdit ? `${submitButton} sm:w-auto sm:px-6` : `${submitButton} @3xl:w-auto @3xl:px-8`}>
                    {isSubmitting
                        ? 'Saving...'
                        : (isEdit ? 'Save changes' : 'Save and continue')}
                </button>
            </div>
        </form>
    )
}