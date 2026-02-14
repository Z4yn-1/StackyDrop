import { createContext, useContext, useState } from "react";
import Toast from "./Toast";

const ToastContext = createContext();

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }) {

  const [toast, setToast] = useState(null);

  const showToast = (text, type = "success") => {
    setToast({ text, type });

    setTimeout(() => setToast(null), 2000); // auto hide
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      {toast && <Toast text={toast.text} type={toast.type} />}
    </ToastContext.Provider>
  );
}
