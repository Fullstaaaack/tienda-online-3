import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/* Las peticiones a /api se redirigen al backend Spring Boot (puerto 8080).
   El backend ya usa el prefijo /api, así que la ruta se envía tal cual.
   Así el frontend usa rutas relativas y el navegador no necesita CORS en desarrollo.
   Para apuntar a otro servidor: VITE_API_TARGET=http://mi-servidor:8080 npm run dev */
const proxy = {
  "/api": {
    target: process.env.VITE_API_TARGET || "http://localhost:8080",
    changeOrigin: true
  }
};

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, open: true, proxy },
  preview: { port: 4173, proxy }
});
