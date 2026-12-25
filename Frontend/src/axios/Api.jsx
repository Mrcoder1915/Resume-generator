import Axios from "axios";

// Development talks to the API on :3001. A production build is served by the API itself.
const baseURL = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? 'http://localhost:3001' : '');

const Api = Axios.create({
    baseURL,
    withCredentials: true  // send auth cookies
});

Api.interceptors.response.use(
    response => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry && !/\/(login|register)$/.test(originalRequest.url)) {
            originalRequest._retry = true;
            try {
                await Axios.post(`${baseURL}/ResumeGenerator/refresh`, {}, { withCredentials: true });
                return Api(originalRequest);
            } catch {
                // fall through to the original error
            }
        }

        return Promise.reject(error);
    }
);

export default Api;
