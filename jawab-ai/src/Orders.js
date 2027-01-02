import { useState } from 'react';
import './Dashboard.css';

function Orders() {
  const [orders, setOrders] = useState(() => {
    const saved = localStorage.getItem('orders');
    return saved ? JSON.parse(saved) : [
      { id: 1, customer: 'Ahmed Raza', product: 'Shoes', amount: 4500, status: 'Pending' },
      { id: 2, customer: 'Fatima Khan', product: 'Handbag', amount: 6200, status: 'Shipped' },
    ];
  });
  const [customer, setCustomer] = useState('');
  const [product, setProduct] = useState('');
  const [amount, setAmount] = useState('');

  function save(list) {
    setOrders(list);
    localStorage.setItem('orders', JSON.stringify(list));
  }

  function addOrder() {
  if (!customer.trim() || !product.trim() || !amount) return;
const keys = Object.keys(localStorage)
  .filter((k) => k === 'products' || k.startsWith('products_'))
  .sort((a, b) => (b.startsWith('products_') ? 1 : 0) - (a.startsWith('products_') ? 1 : 0));
let foundKey = null;
let savedProducts = [];
let item = null;
for (const key of keys) {
  const list = JSON.parse(localStorage.getItem(key) || '[]');
  const match = list.find(
    (p) => p.name && p.name.trim().toLowerCase() === product.trim().toLowerCase()
  );
  if (match) {
    foundKey = key;
    savedProducts = list;
    item = match;
    break;
  }
}

if (!item) return alert('Ye product Products page mein nahi mila. Naam bilkul waisa hi likho jaisa wahan hai.');
if (Number(item.stock) <= 0) return alert('Is product ka stock khatam hai, order add nahi hoga.');

const updatedProducts = savedProducts.map((p) =>
  p.id === item.id ? { ...p, stock: Number(p.stock) - 1 } : p
);
localStorage.setItem(foundKey, JSON.stringify(updatedProducts));
  localStorage.setItem("products", JSON.stringify(updatedProducts));

  const newOrder = { id: Date.now(), customer, product, amount: Number(amount), status: "Pending" };
  const updated = [newOrder, ...orders];
  setOrders(updated);
  localStorage.setItem("orders", JSON.stringify(updated));
  setCustomer(""); setProduct(""); setAmount("");
}
    save([...orders, {
      id: Date.now(),
      customer: customer,
      product: product,
      amount: Number(amount),
      status: 'Pending'
    }]);
    setCustomer('');
    setProduct('');
    setAmount('');
  }

  const keys = Object.keys(localStorage).filter(
    (k) => k === 'products' || k.startsWith('products_')
  );

  let foundKey = null;
  let savedProducts = [];
  let item = null;

  for (const key of keys) {
    const list = JSON.parse(localStorage.getItem(key) || '[]');
    const match = list.find(
      (p) => p.name && p.name.trim().toLowerCase() === product.trim().toLowerCase()
    );
    if (match) {
      foundKey = key;
      savedProducts = list;
      item = match;
      break;
    }
  }

  if (!item) {
    alert('Ye product Products page mein nahi mila. Naam bilkul waisa hi likho jaisa wahan hai.');
    return;
  }

  if (Number(item.stock) <= 0) {
    alert('Is product ka stock khatam hai, order add nahi hoga.');
    return;
  }

  const updatedProducts = savedProducts.map((p) =>
    p.id === item.id ? { ...p, stock: Number(p.stock) - 1 } : p
  );
  localStorage.setItem(foundKey, JSON.stringify(updatedProducts));

  save([...orders, {
    id: Date.now(),
    customer: customer,
    product: product,
    amount: Number(amount),
    status: 'Pending'
  }]);
  setCustomer('');
  setProduct('');
  setAmount('');
}
  function changeStatus(id, status) {
    save(orders.map((o) => o.id === id ? { ...o, status: status } : o));
  }

  function deleteOrder(id) {
    save(orders.filter((o) => o.id !== id));
  }

  return (
    <div>
      <h2>📦 Orders</h2>
      <p style={{color:'#64748b'}}>Naya order joro aur status badlo.</p>

      <div className="panel" style={{marginTop:'20px'}}>
        <h3>Naya Order</h3>
        <input className="form-input" placeholder="Customer ka naam"
          value={customer} onChange={(e) => setCustomer(e.target.value)} />
        <input className="form-input" placeholder="Product, masalan Shoes"
          value={product} onChange={(e) => setProduct(e.target.value)} />
        <input className="form-input" type="number" placeholder="Amount, masalan 4500"
          value={amount} onChange={(e) => setAmount(e.target.value)} />
        <button className="new-btn" onClick={addOrder}>+ Order Joro</button>
      </div>

      <div className="panel" style={{marginTop:'20px'}}>
        <h3>Saare Orders ({orders.length})</h3>
        {orders.map((o) => (
          <div key={o.id} style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'14px 0', borderBottom:'1px solid #1e293b'}}>
            <div>
              <strong>{o.customer}</strong>
              <p style={{color:'#64748b', margin:'4px 0'}}>{o.product} · Rs {o.amount.toLocaleString()}</p>
            </div>
            <div style={{display:'flex', gap:'8px'}}>
              <select value={o.status} onChange
              ={(e) => changeStatus(o.id, e.target.value)} style={{ padding: '10px', borderRadius: '10px', border: '1px solid #ddd' }}>
<option>Pending</option>
<option>Confirm</option>
<option>Shipped</option>
<option>Delivered</option>
</select>
              <button onClick={() => deleteOrder(o.id)}
                style={{border:0, background:'#3f1d24', color:'#dc2626', padding:'10px 14px', borderRadius:'10px', cursor:'pointer', fontWeight:'700'}}>
                Delete
              </button>
            </div>
          </div>
        ))}
        {orders.length === 0 && <p style={{color:'#64748b'}}>Abhi koi order nahi.</p>}
      </div>
    </div>
  );
export default Orders;


