import { useEffect, useRef, useState } from "react";
import { ToastContext as C } from "./toast-context";
export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const timers = useRef(new Set());
  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
    },
    [],
  );
  const notify = (message, type = "success") => {
    const id = Date.now() + Math.random();
    setItems((x) => [...x, { id, message, type }]);
    const timer = setTimeout(() => {
      setItems((x) => x.filter((t) => t.id !== id));
      timers.current.delete(timer);
    }, 4000);
    timers.current.add(timer);
  };
  return (
    <C.Provider value={{ notify }}>
      {children}
      <div className="toast-stack" aria-live="polite">
        {items.map((t) => (
          <div
            key={t.id}
            className={`toast toast--${t.type}`}
            role={t.type === "error" ? "alert" : "status"}
          >
            {t.message}
          </div>
        ))}
      </div>
    </C.Provider>
  );
}
