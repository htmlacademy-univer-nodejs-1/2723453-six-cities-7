import axios, { AxiosInstance, AxiosRequestConfig, AxiosError } from 'axios';
import { toast } from 'react-toastify';

import { ApiRoute } from './const';
import { Token } from './utils';

const BACKEND_URL = 'http://localhost:4000';
const REQUEST_TIMEOUT = 5000;

export const createAPI = (): AxiosInstance => {
  const api = axios.create({
    baseURL: BACKEND_URL,
    timeout: REQUEST_TIMEOUT,
  });

  api.interceptors.request.use(
    (config: AxiosRequestConfig) => {
      const token = Token.get();
      const method = config.method?.toLowerCase();
      const isAuthSubmit =
        method === 'post' &&
        (config.url === ApiRoute.Login || config.url === ApiRoute.Register);

      if (token && config.headers && !isAuthSubmit && !config.headers['Authorization']) {
        config.headers['Authorization'] = `Bearer ${token}`;
      }

      return config;
    }
  );

  api.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
      const isAuthCheck =
        error.config?.url === ApiRoute.Login &&
        error.config?.method?.toLowerCase() === 'get';

      if (!isAuthCheck) {
        toast.dismiss();
        const responseData = error.response?.data;
        let errorMessage = error.message;

        if (responseData && typeof responseData === 'object' && 'error' in responseData) {
          errorMessage = String(responseData.error);
        } else if (Array.isArray(responseData) && responseData.length > 0) {
          const firstConstraints = responseData[0]?.constraints;
          if (firstConstraints) {
            errorMessage = String(Object.values(firstConstraints)[0]);
          }
        }

        toast.warn(errorMessage);
      }

      return Promise.reject(error);
    }
  );

  return api;
};
