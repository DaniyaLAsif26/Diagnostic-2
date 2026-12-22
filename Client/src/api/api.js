import axios from "axios";

const BackendURL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

const api = axios.create({
  baseURL: `${BackendURL}/api`,
  withCredentials: true,
})

let onSessionExpired = () => {}
export const setSessionExpiredHandler = (fn) => { onSessionExpired = fn }

// A 401 from these must not trigger a refresh
const NO_REFRESH = ['/auth/login', '/auth/signup', '/auth/refresh', '/auth/logout']

let refreshing = null

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config

    if (err.response?.status !== 401 || original._retried || NO_REFRESH.some((path) => original.url.startsWith(path))) {
      return Promise.reject(err)
    }

    original._retried = true

    // Requests that fail together share one refresh call
    refreshing ??= api.post('/auth/refresh').finally(() => { refreshing = null })

    // Retry even if it failed: another tab may have just refreshed
    await refreshing.catch(() => {})

    try {
      return await api(original)
    }
    catch (retryErr) {
      if (retryErr.response?.status === 401) onSessionExpired()   // still 401: the session is over
      throw retryErr
    }
  }
)

export default api