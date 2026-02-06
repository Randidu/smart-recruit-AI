import axios from 'axios';

const API_TAG = import.meta.env.VITE_API_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: API_TAG,
});

export default api;
