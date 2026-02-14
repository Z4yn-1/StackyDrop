import React from "react";
import { useCart } from "../CartContext";
import "./MyCart.css";

export default function MyCart() {

  const { cart, setCart } = useCart();

  /* =========================================================
      AUTO-FIX: clamp quantities to stock on load / refresh
     ========================================================= */
  React.useEffect(() => {
    setCart(prev =>
      prev.map(item => {
        const maxStock = item.stock ?? 9999;   // fallback if stock missing

        // if cart qty > stock, clamp to stock
        if (item.qty > maxStock) {
          return { ...item, qty: maxStock };
        }

        // if qty missing or 0, force to 1
        if (!item.qty || item.qty < 1) {
          return { ...item, qty: 1 };
        }

        return item;
      })
    );
  }, []);


  // increase qty but not above stock
  const increaseQty = (id) => {
    setCart(cart.map(item => {

      const maxStock = item.stock ?? 9999;

      return item.id === id
        ? {
            ...item,
            qty: item.qty < maxStock ? item.qty + 1 : maxStock
          }
        : item;
    }));
  };

  // decrease qty but not below 1
  const decreaseQty = (id) => {
    setCart(cart.map(item =>
      item.id === id && item.qty > 1
        ? { ...item, qty: item.qty - 1 }
        : item
    ));
  };

  // remove item
  const removeItem = (id) => {
    setCart(cart.filter(item => item.id !== id));
  };

  // clear full cart
  const clearCart = () => {
    if (window.confirm("Clear all items?")) setCart([]);
  };

  // compute total safely
  const total = cart.reduce((sum, item) => {

    const numericPrice =
      parseFloat(String(item.price).replace(/[^0-9.]/g, "")) || 0;

    return sum + numericPrice * (item.qty || 1);

  }, 0);


  if (cart.length === 0)
    return (
      <div className="cart-page">
        <h2>Your Cart is Empty 🛒</h2>
      </div>
    );


  return (
    <div className="cart-page">

      <h2>My Cart</h2>

      <table className="cart-table">

        <thead>
          <tr>
            <th>Product</th>
            <th>Name</th>
            <th>Qty</th>
            <th>Price</th>
            <th>Remove</th>
          </tr>
        </thead>

        <tbody>
          {cart.map(item => {

            const numericPrice =
              parseFloat(String(item.price).replace(/[^0-9.]/g, "")) || 0;

            const maxStock = item.stock ?? 9999;

            return (
              <tr key={item.id}>

                <td>
                  <img
                    src={
                      item.image?.startsWith("http")
                        ? item.image
                        : "http://127.0.0.1:1000" + item.image
                    }
                    alt=""
                    className="cart-img"
                  />
                </td>

                <td>{item.name}</td>

                <td>
                  <button onClick={() => decreaseQty(item.id)}>-</button>

                  <span>{item.qty}</span>

                  <button
                    onClick={() => increaseQty(item.id)}
                    disabled={item.qty >= maxStock}
                  >
                    +
                  </button>

                  {item.qty >= maxStock && (
                    <div style={{ color: "orange", fontSize: "12px" }}>
                      Max stock reached
                    </div>
                  )}
                </td>

                <td>₹ {numericPrice * (item.qty || 1)}</td>

                <td>
                  <button
                    className="remove-btn"
                    onClick={() => removeItem(item.id)}
                  >
                    <span>🗑</span> Remove
                  </button>
                </td>

              </tr>
            );
          })}
        </tbody>

      </table>

      <div className="cart-footer">
        <h3>Total: ₹ {total}</h3>

        <button className="clear-btn" onClick={clearCart}>
          Clear Cart
        </button>

        <button
          className="checkout-btn"
          onClick={() => {
            alert("Payment completed ✔");
            setCart([]);
          }}
        >
          Proceed to Checkout
        </button>
      </div>

    </div>
  );
}
