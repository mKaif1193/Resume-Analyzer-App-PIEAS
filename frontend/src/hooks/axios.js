import axios from "axios";

export const baseURL = "http://127.0.0.1:8001/";

const AxiosInstance = axios.create({
  baseURL,
  headers: {
    Accept: "application/json",
  },
});

AxiosInstance.interceptors.request.use(
  (config) => {
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    } else {
      config.headers["Content-Type"] = "application/json";
    }

    const token = localStorage.getItem("token");
    if (token) config.headers["Authorization"] = `Token ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

export default AxiosInstance;
