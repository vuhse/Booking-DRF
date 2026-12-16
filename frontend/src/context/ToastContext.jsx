import { useState } from "react";
import { ToastContext as C } from "./toast-context";
export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const notify = (message, type = "success") => {
    const id = Date.now() + Math.random();
    setItems((x) => [...x, { id, message, type }]);
    setTimeout(() => setItems((x) => x.filter((t) => t.id !== id)), 4000);
  };
  return (
    <C.Provider value={{ notify }}>
      {children}
      <div className="toast-stack" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className={`toast toast--${t.type}`}>
            {t.message}
          </div>
        ))}
      </div>
    </C.Provider>
  );
}
