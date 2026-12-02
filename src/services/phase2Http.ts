import axios from "axios";

const phase2API = axios.create({
  baseURL: import.meta.env.VITE_PHASE2_API_URL ?? "http://localhost:5000/api",

  timeout: 15000,

  headers: {
    Accept: "application/json",
  },
});

export default phase2API;
