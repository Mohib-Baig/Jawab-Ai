import { useState, useEffect } from "react";

function Products() {
  const [products, setProducts] = useState([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("products") || "[]");
    setProducts(saved);
  }, []);

  function save(list) {
    setProducts(list);
    localStorage.setItem("products", JSON.stringify(list));
  }

  function addProduct() {
    if (!name || !price) return;
    const naya = {
      id: Date.now(),
      name,
      price: Number(price),
      stock: Number(stock) || 0,
    };
    save([...products, naya]);
    setName("");
    setPrice("");
    setStock("");
  }

  function deleteProduct(id) {
    save(products.filter((p) => p.id !== id));
  }

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const inputStyle = {
    width: "100%",
    padding: "12px",
    margin: "6px 0 14px",
    border: "1px solid #1e3a4c",
    borderRadius: "10px",
    fontSize: "15px",
    boxSizing: "border-box",
  };

  return (
    <div>
      <h2 style={{ marginBottom: "18px" }}>Products</h2>

      <input
        style={inputStyle}
        placeholder="Product ka naam"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <input
        style={inputStyle}
        placeholder="Price, masalan 4500"
        value={price}
        onChange={(e) => setPrice(e.target.value)}
      />
      <input
        style={inputStyle}
        placeholder="Stock, masalan 10"
        value={stock}
        onChange={(e) => setStock(e.target.value)}
      />
      <button
        onClick={addProduct}
        style={{
          border: 0,
          background: "#0891b2",
          color: "white",
          padding: "12px 22px",
          borderRadius: "10px",
          fontWeight: "bold",
          cursor: "pointer",
          marginBottom: "24px",
        }}
      >
        Product Joro
      </button>

      <input
        style={inputStyle}
        placeholder="Product dhoondo..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {filtered.map((p) => (
        <div
          key={p.id}
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "12px 0",
            borderBottom: "1px solid #f1f5f9",
          }}
        >
          <span>
            {p.name} - Rs {p.price} - Stock: {p.stock}
          </span>
          <button
            onClick={() => deleteProduct(p.id)}
            style={{
              border: 0,
              background: "none",
              color: "#dc2626",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            Delete
          </button>
        </div>
      ))}

      {filtered.length === 0 && <p>Koi product nahi hai.</p>}
    </div>
  );
}

export default Products;


