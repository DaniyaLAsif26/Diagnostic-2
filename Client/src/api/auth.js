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
