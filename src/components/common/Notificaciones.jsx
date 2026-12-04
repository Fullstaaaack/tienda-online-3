/* Sistema de notificaciones tipo "toast" (feedback al agregar al carrito, guardar, etc.) */
import { createContext, useCallback, useContext, useState } from "react";

const NotificacionesContext = createContext({ notificar: () => {} });

export function NotificacionesProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const notificar = useCallback((mensaje, tipo = "success") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, mensaje, tipo }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000);
  }, []);

  return (
    <NotificacionesContext.Provider value={{ notificar }}>
      {children}
      <div className="toast-container position-fixed bottom-0 end-0 p-3" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast show align-items-center text-bg-${t.tipo} border-0`} role="status">
            <div className="d-flex">
              <div className="toast-body">{t.mensaje}</div>
              <button type="button" className="btn-close btn-close-white me-2 m-auto" aria-label="Cerrar"
                onClick={() => setToasts((all) => all.filter((x) => x.id !== t.id))} />
            </div>
          </div>
        ))}
      </div>
    </NotificacionesContext.Provider>
  );
}

export const useNotificaciones = () => useContext(NotificacionesContext);
