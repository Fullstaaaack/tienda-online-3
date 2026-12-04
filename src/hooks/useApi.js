import { useCallback, useEffect, useRef, useState } from "react";
import { suscribir } from "../services/api";

/**
 * Hook que conecta un componente con la API REST (backend Spring Boot).
 * - Ejecuta `consulta()` (una función async) al montar y cuando cambian `deps`.
 * - Expone { datos, cargando, error, recargar }.
 * - Vuelve a consultar cuando la capa API notifica una escritura,
 *   por lo que la interfaz se actualiza en tiempo real tras un CRUD.
 */
export function useApi(consulta, deps = [], inicial = null) {
  const [estado, setEstado] = useState({ datos: inicial, cargando: true, error: null });
  const consultaRef = useRef(consulta);
  consultaRef.current = consulta;

  const recargar = useCallback(async () => {
    try {
      const datos = await consultaRef.current();
      setEstado({ datos, cargando: false, error: null });
    } catch (e) {
      setEstado((s) => ({ ...s, cargando: false, error: e.message }));
    }
  }, []);

  useEffect(() => {
    let activo = true;
    setEstado((s) => ({ ...s, cargando: true }));
    const ejecutar = async () => {
      try {
        const datos = await consultaRef.current();
        if (activo) setEstado({ datos, cargando: false, error: null });
      } catch (e) {
        if (activo) setEstado((s) => ({ ...s, cargando: false, error: e.message }));
      }
    };
    ejecutar();
    const desuscribir = suscribir(() => { if (activo) ejecutar(); });
    return () => { activo = false; desuscribir(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { ...estado, recargar };
}
