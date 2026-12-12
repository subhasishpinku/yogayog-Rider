import { create } from 'axios';

const axiosInstance = create({
  baseURL: "https://courier.yogayog.net/api/",
  headers: {
    "Content-Type": "application/json",
  },
});

axiosInstance.interceptors.response.use(
  (response) => {
    console.log('[API response]', response.config?.method?.toUpperCase(), response.config?.url, response.status, response.data);
    return response;
  },
  (error) => {
    console.log('[API error response]', error.config?.method?.toUpperCase(), error.config?.url, error.response?.status, error.response?.data || error.message);
    return Promise.reject(error);
  },
);

export default axiosInstance;
