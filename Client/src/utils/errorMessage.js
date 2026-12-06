export const errorMessage = (err) =>
    err?.response?.data?.message ?? err?.message ?? 'Something went wrong'