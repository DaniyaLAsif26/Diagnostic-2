import api from "./api";

export const startSignUp = (email) =>
    api.post('/auth/signup/start', { email })
        .then((res) => res.data.data)


export const verifyCode = ({ email, code }) =>
    api.post('/auth/signup/verify', { email, code })
        .then((res) => res.data.data)


export const completePassword = (password) =>
    api.post('/auth/signup/complete', { password })
        .then((res) => res.data.data)

export const startLogin = (data) =>
    api.post('/auth/login', data)
        .then((res) => res.data.data.user)

export const getMe = () =>
    api.get('/auth/me')
        .then((res) => res.data.data.user)

export const logout = () => api.post('/auth/logout')

