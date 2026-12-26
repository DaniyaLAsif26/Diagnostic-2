import { useMutation } from '@tanstack/react-query'
import { useDispatch } from 'react-redux'

import { updateProfile } from '../api/user'
import { setUser } from '../features/auth/authSlice'

export const useUpdateProfile = () => {
    const dispatch = useDispatch()

    return useMutation({
        mutationFn: updateProfile,
        onSuccess: (user) => dispatch(setUser(user)),
    })
}