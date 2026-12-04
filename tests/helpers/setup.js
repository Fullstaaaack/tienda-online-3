/* Configuración global de las pruebas:
   - Almacenamiento del navegador limpio (aislamiento entre specs).
   - API falsa (mock de fetch que imita el backend Spring Boot) con datos semilla frescos. */
import { instalarApiFalsa } from "./apiFalsa";

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  instalarApiFalsa();
});
