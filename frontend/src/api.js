// src/api.js
import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:1000", // ✅ Django backend port
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("access");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;
