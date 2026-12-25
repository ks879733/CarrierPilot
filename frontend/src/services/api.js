import axios from 'axios'

const api = axios.create({
  baseURL: "http://localhost:7000/api/v1",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

let refreshRequest

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    const isAuthRequest = originalRequest?.url?.startsWith('/auth/')

    if (error.response?.status !== 401 || !originalRequest || originalRequest._retried || isAuthRequest) {
      return Promise.reject(error)
    }

    originalRequest._retried = true
    try {
      refreshRequest ??= axios.post(`${api.defaults.baseURL}/auth/refresh`, {}, { withCredentials: true })
      await refreshRequest
      return api(originalRequest)
    } catch (refreshError) {
      window.dispatchEvent(new Event('careerpilot:session-expired'))
      return Promise.reject(refreshError)
    } finally {
      refreshRequest = undefined
    }
  },
)

export default api
