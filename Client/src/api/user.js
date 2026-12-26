import api from "./api";

export const updateProfile = (data) =>
    api.put('/users/me/profile', data)
        .then((res) => res.data.data.user)