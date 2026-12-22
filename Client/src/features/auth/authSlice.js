import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getMe, logout } from '../../api/auth'
import { errorMessage } from '../../utils/errorMessage'

export const fetchMe = createAsyncThunk('auth/fetchMe', async (_, { rejectWithValue }) => {
    try {
        return await getMe()
    }
    catch (err) {
        if (err.response?.status === 401) return null
        return rejectWithValue(errorMessage(err))
    }
})

export const logoutUser = createAsyncThunk('auth/logout', async (_, { rejectWithValue }) => {
    try {
        await logout()
    }
    catch (err) {
        return rejectWithValue(errorMessage(err))
    }
})

const authSlice = createSlice({
    name: "auth",
    initialState: {
        user: null,
        status: 'loading'
    },
    reducers: {
        setUser: (state, action) => {
            state.user = action.payload
            state.status = 'authenticated'
        },

        clearUser: (state) => {
            state.user = null
            state.status = 'unauthenticated'
        },
    },

    extraReducers: (builder) => {
        builder
            .addCase(fetchMe.fulfilled, (state, action) => {
                state.user = action.payload
                state.status = action.payload ? 'authenticated' : 'unauthenticated'
            })
            .addCase(fetchMe.rejected, (state) => {
                state.status = 'error'
            })
            .addCase(logoutUser.fulfilled, (state) => {
                state.user = null
                state.status = 'unauthenticated'
            })
    }
})

export const { setUser, clearUser } = authSlice.actions
export default authSlice.reducer

export const selectUser = (state) => state.auth.user
export const selectAuthStatus = (state) => state.auth.status
export const selectIsAdmin = (state) => state.auth.user?.role === 'ADMIN'