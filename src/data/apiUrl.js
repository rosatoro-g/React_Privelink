export const API_URL = (
  import.meta.env.VITE_API_URL?.trim() || "http://localhost:8080"
).replace(/\/+$/, "");
