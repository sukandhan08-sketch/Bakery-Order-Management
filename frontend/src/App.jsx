
import { useEffect, useState } from "react";
import axios from "axios";

const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || "http://localhost:5000") + "/api"
});

const statuses = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Delivered",
  "Cancelled"
];

export default function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);

  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("bakery_user") || "null")
  );
  const [token, setToken] = useState(
    localStorage.getItem("bakery_token") || ""
  );

  const [page, setPage] = useState("shop");
  const [adminTab, setAdminTab] = useState("products");
  const [msg, setMsg] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [address, setAddress] = useState("");
  const [orders, setOrders] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);

  const [productForm, setProductForm] = useState({
    name: "",
    description: "",
    category: "Bakery",
    price: "",
    stock: "10"
  });

  const headers = token
    ? { Authorization: "Bearer " + token }
    : {};

  async function load() {
    try {
      const r = await api.get("/products");
      setProducts(r.data);
    } catch {
      setMsg("Cannot connect to backend.");
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function loadOrders() {
    try {
      const r = await api.get("/orders", { headers });
      setOrders(r.data);
    } catch (e) {
      setMsg(e.response?.data?.message || "Could not load orders");
    }
  }

  useEffect(() => {
    if (page === "admin" && adminTab === "orders" && token) {
      loadOrders();
    }
  }, [page, adminTab, token]);

  async function auth(e) {
    e.preventDefault();

    try {
      const r = await api.post("/auth/" + page, form);

      if (page === "register") {
        setMsg("Registered! Please log in.");
        setPage("login");
      } else {
        setToken(r.data.token);
        setUser(r.data.user);

        localStorage.setItem("bakery_token", r.data.token);
        localStorage.setItem(
          "bakery_user",
          JSON.stringify(r.data.user)
        );

        setPage("shop");
        setMsg("Login successful");
      }
    } catch (e) {
      setMsg(e.response?.data?.message || "Request failed");
    }
  }

  function add(p) {
    setCart(old => {
      const x = old.find(i => i._id === p._id);

      return x
        ? old.map(i =>
            i._id === p._id
              ? { ...i, quantity: i.quantity + 1 }
              : i
          )
        : [...old, { ...p, quantity: 1 }];
    });

    setMsg("Added to cart");
  }

  async function checkout() {
    if (!token) {
      setPage("login");
      return;
    }

    try {
      await api.post(
        "/orders",
        {
          address,
          items: cart.map(x => ({
            productId: x._id,
            quantity: x.quantity
          }))
        },
        { headers }
      );

      setCart([]);
      setAddress("");
      setMsg("Order placed successfully");
    } catch (e) {
      setMsg(e.response?.data?.message || "Order failed");
    }
  }

  function resetProductForm() {
    setEditingProduct(null);

    setProductForm({
      name: "",
      description: "",
      category: "Bakery",
      price: "",
      stock: "10"
    });
  }

  function startEdit(p) {
    setEditingProduct(p);

    setProductForm({
      name: p.name || "",
      description: p.description || "",
      category: p.category || "Bakery",
      price: p.price ?? "",
      stock: p.stock ?? 0
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveProduct(e) {
    e.preventDefault();

    const data = {
      ...productForm,
      price: Number(productForm.price),
      stock: Number(productForm.stock)
    };

    try {
      if (editingProduct) {
        await api.put(
          "/products/" + editingProduct._id,
          data,
          { headers }
        );

        setMsg("Product updated successfully");
      } else {
        await api.post("/products", data, { headers });
        setMsg("Product added successfully");
      }

      resetProductForm();
      await load();
    } catch (e) {
      setMsg(e.response?.data?.message || "Product save failed");
    }
  }

  async function remove(id) {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      await api.delete("/products/" + id, { headers });
      await load();
      setMsg("Product deleted successfully");

      if (editingProduct?._id === id) {
        resetProductForm();
      }
    } catch (e) {
      setMsg(e.response?.data?.message || "Delete failed");
    }
  }

  async function updateOrderStatus(id, status) {
    try {
      await api.put(
        "/orders/" + id,
        { status },
        { headers }
      );

      setMsg("Order status updated successfully");
      await loadOrders();
    } catch (e) {
      setMsg(e.response?.data?.message || "Status update failed");
    }
  }

  function logout() {
    localStorage.removeItem("bakery_token");
    localStorage.removeItem("bakery_user");

    setToken("");
    setUser(null);
    setPage("shop");
    setOrders([]);
    setMsg("Logged out");
  }

  const total = cart.reduce(
    (s, x) => s + x.price * x.quantity,
    0
  );

  return (
    <>
      <header>
        <b>🥐 Sweet Crumbs</b>

        <nav>
          <button onClick={() => setPage("shop")}>Shop</button>

          <button onClick={() => setPage("cart")}>
            Cart ({cart.length})
          </button>

          {user?.role === "admin" && (
            <button onClick={() => setPage("admin")}>
              Admin
            </button>
          )}

          {user ? (
            <>
              <span>{user.name}</span>
              <button onClick={logout}>Logout</button>
            </>
          ) : (
            <>
              <button onClick={() => setPage("login")}>Login</button>
              <button onClick={() => setPage("register")}>
                Register
              </button>
            </>
          )}
        </nav>
      </header>

      <main>
        <section className="hero">
          <small>FRESHLY BAKED, EVERY DAY</small>
          <h1>A little sweetness<br />in every bite.</h1>
          <p>Handcrafted bakery treats, made fresh with love.</p>
          <button onClick={() => setPage("shop")}>
            Explore bakery
          </button>
        </section>

        {msg && (
          <p className="message">
            {msg}
            <button onClick={() => setMsg("")}>×</button>
          </p>
        )}

        {/* SHOP */}
        {page === "shop" && (
          <>
            <h2>Today's favourites</h2>

            <div className="grid">
              {products.map(p => (
                <article key={p._id}>
                  <div className="pic">
                    {p.image
                      ? <img src={p.image} alt={p.name} />
                      : "🍰"}
                  </div>

                  <small>{p.category}</small>
                  <h3>{p.name}</h3>
                  <p>{p.description}</p>
                  <b>₹{p.price}</b>

                  <button
                    onClick={() => add(p)}
                    disabled={!p.stock}
                  >
                    Add to cart
                  </button>
                </article>
              ))}
            </div>

            {!products.length && <p>No products available yet.</p>}
          </>
        )}

        {/* LOGIN AND REGISTER */}
        {(page === "login" || page === "register") && (
          <section className="panel">
            <h2>
              {page === "login" ? "Login" : "Create account"}
            </h2>

            <form onSubmit={auth}>
              {page === "register" && (
                <input
                  placeholder="Full name"
                  required
                  value={form.name}
                  onChange={e =>
                    setForm({ ...form, name: e.target.value })
                  }
                />
              )}

              <input
                type="email"
                placeholder="Email"
                required
                value={form.email}
                onChange={e =>
                  setForm({ ...form, email: e.target.value })
                }
              />

              <input
                type="password"
                placeholder="Password (min 6)"
                minLength="6"
                required
                value={form.password}
                onChange={e =>
                  setForm({ ...form, password: e.target.value })
                }
              />

              <button>
                {page === "login" ? "Login" : "Register"}
              </button>
            </form>

            <p>
              <a onClick={() =>
                setPage(page === "login" ? "register" : "login")
              }>
                {page === "login"
                  ? "Create an account"
                  : "Already registered? Login"}
              </a>
            </p>
          </section>
        )}

        {/* CART */}
        {page === "cart" && (
          <section className="panel">
            <h2>Your cart</h2>

            {cart.map(x => (
              <p key={x._id}>
                {x.name} × {x.quantity} — ₹{x.price * x.quantity}
              </p>
            ))}

            <h3>Total: ₹{total}</h3>

            {cart.length > 0 && (
              <>
                <input
                  placeholder="Delivery address"
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                />

                <button onClick={checkout}>
                  Place order
                </button>
              </>
            )}
          </section>
        )}

        {/* ADMIN PANEL */}
        {page === "admin" && user?.role === "admin" && (
          <section className="panel">
            <h2>Admin Dashboard</h2>

            <div className="admin-tabs">
              <button
                onClick={() => {
                  setAdminTab("products");
                  resetProductForm();
                }}
              >
                Manage Products
              </button>

              <button
                onClick={() => setAdminTab("orders")}
              >
                Customer Orders
              </button>
            </div>

            {/* PRODUCT MANAGEMENT */}
            {adminTab === "products" && (
              <>
                <h3>
                  {editingProduct ? "Edit Product" : "Add Product"}
                </h3>

                <form onSubmit={saveProduct}>
                  <input
                    placeholder="Product name"
                    required
                    value={productForm.name}
                    onChange={e =>
                      setProductForm({
                        ...productForm,
                        name: e.target.value
                      })
                    }
                  />

                  <input
                    placeholder="Description"
                    value={productForm.description}
                    onChange={e =>
                      setProductForm({
                        ...productForm,
                        description: e.target.value
                      })
                    }
                  />

                  <input
                    placeholder="Category"
                    value={productForm.category}
                    onChange={e =>
                      setProductForm({
                        ...productForm,
                        category: e.target.value
                      })
                    }
                  />

                  <input
                    type="number"
                    min="0"
                    placeholder="Price"
                    required
                    value={productForm.price}
                    onChange={e =>
                      setProductForm({
                        ...productForm,
                        price: e.target.value
                      })
                    }
                  />

                  <input
                    type="number"
                    min="0"
                    placeholder="Stock"
                    required
                    value={productForm.stock}
                    onChange={e =>
                      setProductForm({
                        ...productForm,
                        stock: e.target.value
                      })
                    }
                  />

                  <button>
                    {editingProduct ? "Save Changes" : "Add Product"}
                  </button>

                  {editingProduct && (
                    <button
                      type="button"
                      onClick={resetProductForm}
                    >
                      Cancel Edit
                    </button>
                  )}
                </form>

                <h3>All Products</h3>

                {products.map(p => (
                  <p key={p._id}>
                    <b>{p.name}</b> — ₹{p.price}
                    {" "} | Stock: {p.stock}

                    <button onClick={() => startEdit(p)}>
                      Edit
                    </button>

                    <button onClick={() => remove(p._id)}>
                      Delete
                    </button>
                  </p>
                ))}
              </>
            )}

            {/* ORDER MANAGEMENT */}
            {adminTab === "orders" && (
              <>
                <h3>Customer Orders</h3>

                <button onClick={loadOrders}>
                  Refresh Orders
                </button>

                {orders.length === 0 && (
                  <p>No customer orders found.</p>
                )}

                {orders.map(order => (
                  <article className="order-card" key={order._id}>
                    <h3>
                      Order #{order._id.slice(-6)}
                    </h3>

                    <p>
                      <b>Customer:</b>{" "}
                      {order.customer?.name || "Customer"}
                    </p>

                    <p>
                      <b>Email:</b>{" "}
                      {order.customer?.email || "Not available"}
                    </p>

                    <p>
                      <b>Delivery address:</b> {order.address}
                    </p>

                    <p>
                      <b>Order items:</b>
                    </p>

                    {order.items?.map((item, index) => (
                      <p key={index}>
                        {item.name} × {item.quantity}
                        {" "}— ₹{item.price * item.quantity}
                      </p>
                    ))}

                    <h3>
                      Total: ₹{order.totalAmount}
                    </h3>

                    <p>
                      <b>Order date:</b>{" "}
                      {new Date(order.createdAt).toLocaleString()}
                    </p>

                    <p>
                      <b>Current status:</b> {order.status}
                    </p>

                    <label>Update order status:</label>

                    <select
                      value={order.status}
                      onChange={e =>
                        updateOrderStatus(order._id, e.target.value)
                      }
                    >
                      {statuses.map(status => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </article>
                ))}
              </>
            )}
          </section>
        )}

      </main>

      <footer>
        Sweet Crumbs Bakery · Made with love
      </footer>
    </>
  );
}
