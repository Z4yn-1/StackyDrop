import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext();

export function useCart() {
  return useContext(CartContext);
}

export function CartProvider({ children }) {

  const [cart, setCart] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem("cart");
    if (saved) {
      const parsed = JSON.parse(saved);

      // 🔥 fix any old bad price values already stored
      const fixed = parsed.map(item => ({
        ...item,
        price: parseFloat(String(item.price).replace(/[^0-9.]/g, "")) || 0
      }));

      setCart(fixed);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);


  const addToCart = (product) => {

    const cleanPrice =
      parseFloat(String(product.price).replace(/[^0-9.]/g, "")) || 0;

    setCart(prev => {
      const exists = prev.find(p => p.id === product.id);

      if (exists) {
        return prev.map(item =>
          item.id === product.id
            ? {
                ...item,
                qty: item.qty < product.stock ? item.qty + 1 : item.stock
              }
            : item
        );
      }

      return [
        ...prev,
        { ...product, price: cleanPrice, qty: 1 }
      ];
    });
  };

  return (
    <CartContext.Provider value={{ cart, setCart, addToCart }}>
      {children}
    </CartContext.Provider>
  );
}
