import { useDispatch } from 'react-redux'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { logoutUser } from '../features/auth/authSlice'

export const useLogout = () => {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const queryClient = useQueryClient()

    return async () => {
        try {
            await dispatch(logoutUser()).unwrap()
            queryClient.clear()                       // drop cached data from this user
            navigate('/', { replace: true })
        }
        catch (message) {
            toast.error(message)
        }
    }
}