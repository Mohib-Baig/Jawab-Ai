import React, { useState, useEffect} from 'react';
import { supabase } from './supaBaseClient';
function Dashboard({ onLogout }) {
  const saved = localStorage.getItem('currentUser') || '';
  let shop = 'My Shop';
  try { shop = JSON.parse(saved).shop || saved || shop; } catch { shop = saved || shop; }

  const [page, setPage] = useState('Dashboard');
  const [products, setProducts] = useState(() => JSON.parse(localStorage.getItem('products_' + shop) || '[]'));
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [repliesUsed, setRepliesUsed] = useState(() => Number(localStorage.getItem('replies_' + shop) || 0));

  const [pName, setPName] = useState('');
  const [pPrice, setPPrice] = useState('');
  const [oCustomer, setOCustomer] = useState('');
  const [oProduct, setOProduct] = useState('');
  const [oAmount, setOAmount] = useState('');
  const [cName, setCName] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [customerMsg, setCustomerMsg] = useState('');
  const [reply, setReply] = useState('');
  const [newShop, setNewShop] = useState(shop);
  const [chats, setChats] = useState([]);
const loadChats = async () => {
  const { data } = await supabase.from('chats').select('*').eq('customer_name', shop).order('created_at', { ascending: false });
  if (data) setChats(data);
};
const loadProducts = async () => {
  const { data } = await supabase.from('products').select('*').eq('shop', shop).order('created_at', { ascending: false });
  if (data) setProducts(data);
};
const loadOrders = async () => {
  const { data } = await supabase.from('orders').select('*').eq('shop', shop).order('created_at', { ascending: false });
  if (data) setOrders(data);
};
const loadCustomers = async () => {
  const { data } = await supabase.from('customers').select('*').eq('shop', shop).order('created_at', { ascending: false });
  if (data) setCustomers(data);
};
useEffect(() => { loadChats(); loadProducts(); loadOrders(); loadCustomers(); }, []);

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    if (onLogout) onLogout();
  };

  const addProduct = () => {
    if (!pName.trim() || !pPrice) return alert('Product ka naam aur price likho');
    supabase.from('products').insert([{ shop: shop, name: pName, price: Number(pPrice) }]).then(({ error }) => { if (error) console.log(error); else loadProducts(); });
    setPName(''); setPPrice('');
  };
const deleteProduct = async (id) => {
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) { console.log(error); alert('Delete nahi hua: ' + error.message); return; }
  loadProducts();
};
  const addOrder = () => {
    if (!oCustomer.trim() || !oProduct.trim() || !oAmount) return alert('Customer, product aur amount likho');
    supabase.from('orders').insert([{ shop: shop, customer: oCustomer, product: oProduct, amount: Number(oAmount), status: 'Pending' }]).then(({ error }) => { if (error) { console.log(error); alert('Order save nahi hua: ' + error.message); } else loadOrders(); });
    setOCustomer(''); setOProduct(''); setOAmount('');
  };

  const toggleStatus = async (order) => {
    const naya = order.status === 'Pending' ? 'Delivered' : 'Pending';
    const { error } = await supabase.from('orders').update({ status: naya }).eq('id', order.id);
    if (error) { console.log(error); alert('Status nahi badla: ' + error.message); return; }
    loadOrders();
  };

  const deleteOrder = async (id) => {
    const { error } = await supabase.from('orders').delete().eq('id', id);
    if (error) { console.log(error); alert('Delete nahi hua: ' + error.message); return; }
    loadOrders();
  };

  const addCustomer = () => {
    if (!cName.trim() || !cPhone.trim()) return alert('Naam aur number likho');
    supabase.from('customers').insert([{ shop: shop, name: cName, phone: cPhone }]).then(({ error }) => { if (error) { console.log(error); alert('Customer save nahi hua: ' + error.message); } else loadCustomers(); });
    setCName(''); setCPhone('');
  };

  const deleteCustomer = async (id) => {
    const { error } = await supabase.from('customers').delete().eq('id', id);
    if (error) { console.log(error); alert('Delete nahi hua: ' + error.message); return; }
    loadCustomers();
  };

  const generateReply = () => {
    if (!customerMsg.trim()) return alert('Pehle customer ka message likho');
    const msg = customerMsg.toLowerCase();
    const list = products.length
      ? products.map((p) => p.name + ' (Rs ' + p.price + ')').join(', ')
      : 'abhi koi product add nahi hua';
    let text = '';

    if (msg.includes('delivery') || msg.includes('deliver') || msg.includes('kab milega')) {
      text = 'Assalam o Alaikum! Delivery 2 se 3 din mein ho jati hai aur charges Rs 250 hain. Order ke liye apna naam, address aur number bhej dein.';
    } else if (msg.includes('price') || msg.includes('qeemat') || msg.includes('rate') || msg.includes('kitne ka')) {
      text = 'Assalam o Alaikum! Hamari products aur prices ye hain: ' + list + '. Konsi product chahiye aap ko?';
    } else if (msg.includes('discount') || msg.includes('offer') || msg.includes('kam karo')) {
      text = 'Assalam o Alaikum! Prices pehle hi boht munasib rakhi hain: ' + list + '. 2 ya zyada products par delivery free kar dein ge.';
    } else if (msg.includes('order') || msg.includes('chahiye') || msg.includes('book')) {
      text = 'Assalam o Alaikum! Zaroor, order confirm karne ke liye apna naam, mukammal address aur phone number bhej dein. Payment cash on delivery hai.';
    } else if (msg.includes('available') || msg.includes('stock') || msg.includes('hai kya')) {
      text = 'Assalam o Alaikum! Ji haan, available hai. Hamari products: ' + list + '. Order karna ho to bata dein.';
    } else {
      text = 'Assalam o Alaikum! ' + shop + ' se rabta karne ka shukriya. Hamari products: ' + list + '. Koi sawal ho to pooch lein.';
    }

    setReply(text);
    supabase.from('chats').insert([{ customer_name: shop, message: customerMsg, reply: text }]).then(({ error }) => {if (error) console.log(error); else loadChats();  });
    const n = repliesUsed + 1;
    setRepliesUsed(n);
    localStorage.setItem('replies_' + shop, n);
  };

  const menu = [
    ['Dashboard', '🏠'], ['Orders', '🛒'], ['Products', '📦'],
    ['Customers', '👥'], ['Messages', '💬'], ['Settings', '⚙️'],
  ];

  const revenue = orders.reduce((sum, o) => sum + Number(o.amount), 0);
  const stats = [
    { label: 'Total Orders', value: orders.length },
    { label: 'Revenue', value: 'Rs ' + revenue },
    { label: 'Pending Orders', value: orders.filter((o) => o.status === 'Pending').length },
    { label: 'Products', value: products.length },
  ];

  const input = { padding: '12px', border: '1px solid #bbf7d0', borderRadius: '8px', fontSize: '15px', marginRight: '10px', marginBottom: '10px' };
  const btn = { padding: '12px 20px', border: 'none', borderRadius: '8px', background: '#16a34a', color: 'white', fontSize: '15px', cursor: 'pointer' };
  const card = { background: 'white', padding: '24px', borderRadius: '14px', boxShadow: '0 2px 8px rgba(22,101,52,0.10)', marginBottom: '20px' };
  const row = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #dcfce7' };
  const del = { border: 'none', background: '#fef2f2', color: '#dc2626', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'Arial, sans-serif', background: '#f0fdf4' }}>
      <aside style={{ width: '230px', background: 'linear-gradient(180deg, #14532d, #166534)', color: 'white', padding: '24px 16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <h2 style={{ margin: '0 0 4px' }}>💬 Jawab AI</h2>
        <p style={{ margin: '0 0 20px', color: '#bbf7d0', fontSize: '13px' }}>{shop}</p>

        {menu.map(([name, icon]) => (
          <button key={name} onClick={() => setPage(name)} style={{ textAlign: 'left', padding: '11px 14px', border: 'none', borderRadius: '8px', background: page === name ? '#22c55e' : 'transparent', color: 'white', fontSize: '15px', cursor: 'pointer' }}>
            {icon} {name}
          </button>
        ))}

        <div style={{ marginTop: 'auto', background: 'rgba(255,255,255,0.12)', padding: '16px', borderRadius: '12px' }}>
          <strong>Free Plan</strong>
          <p style={{ color: '#bbf7d0', fontSize: '13px' }}>{repliesUsed} / 50 replies used</p>
          <div style={{ height: '8px', background: 'rgba(255,255,255,0.25)', borderRadius: '99px' }}>
            <div style={{ width: Math.min(repliesUsed * 2, 100) + '%', height: '100%', background: '#4ade80', borderRadius: '99px' }}></div>
          </div>
        </div>

        <button onClick={handleLogout} style={{ textAlign: 'left', padding: '11px 14px', border: '1px solid rgba(255,255,255,0.4)', borderRadius: '8px', background: 'transparent', color: 'white', fontSize: '15px', cursor: 'pointer' }}>
          🚪 Logout
        </button>
      </aside>

      <main style={{ flex: 1, padding: '32px' }}>
        {page === 'Dashboard' && (
          <div>
            <h1 style={{ margin: '0 0 6px', color: '#14532d' }}>Welcome back 👋</h1>
            <p style={{ color: '#4d7c0f', marginTop: 0 }}>{shop} ka dashboard</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', margin: '24px 0' }}>
              {stats.map((s) => (
                <div key={s.label} style={{ background: 'white', padding: '20px', borderRadius: '14px', borderTop: '4px solid #22c55e', boxShadow: '0 2px 8px rgba(22,101,52,0.10)' }}>
                  <p style={{ margin: 0, color: '#65a30d', fontSize: '13px' }}>{s.label}</p>
                  <h2 style={{ margin: '8px 0 0', color: '#14532d' }}>{s.value}</h2>
                </div>
              ))}
            </div>
            <div style={card}>
              <h3 style={{ marginTop: 0, color: '#14532d' }}>Recent Orders</h3>
              {orders.length === 0 && <p style={{ color: '#65a30d' }}>Abhi koi order nahi hai.</p>}
              {orders.slice(0, 5).map((o) => (
                <div key={o.id} style={row}>
                  <span>{o.customer} — {o.product}</span>
                  <span style={{ color: o.status === 'Delivered' ? '#16a34a' : '#d97706', fontWeight: 'bold' }}>{o.status}</span>
                  <strong>Rs {o.amount}</strong>
                </div>
              ))}
            </div>
          </div>
        )}

        {page === 'Products' && (
          <div>
            <h1 style={{ color: '#14532d' }}>📦 Products</h1>
            <div style={card}>
              <input style={input} placeholder="Product ka naam" value={pName} onChange={(e) => setPName(e.target.value)} />
              <input style={input} type="number" placeholder="Price (Rs)" value={pPrice} onChange={(e) => setPPrice(e.target.value)} />
              <button style={btn} onClick={addProduct}>Add Karo</button>
            </div>
            <div style={card}>
              {products.length === 0 && <p style={{ color: '#65a30d' }}>Abhi koi product nahi hai.</p>}
              {products.map((p) => (
                <div key={p.id} style={row}>
                  <span>{p.name}</span>
                  <span><strong>Rs {p.price}</strong>{' '}
                    <button style={del} onClick={() => deleteProduct(p.id)}>Delete</button>
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {page === 'Orders' && (
          <div>
            <h1 style={{ color: '#14532d' }}>🛒 Orders</h1>
            <div style={card}>
              <input style={input} placeholder="Customer ka naam" value={oCustomer} onChange={(e) => setOCustomer(e.target.value)} />
              <input style={input} placeholder="Product" value={oProduct} onChange={(e) => setOProduct(e.target.value)} />
              <input style={input} type="number" placeholder="Amount (Rs)" value={oAmount} onChange={(e) => setOAmount(e.target.value)} />
              <button style={btn} onClick={addOrder}>Order Add Karo</button>
            </div>
            <div style={card}>
              {orders.length === 0 && <p style={{ color: '#65a30d' }}>Abhi koi order nahi hai.</p>}
              {orders.map((o) => (
                <div key={o.id} style={row}>
                  <span>{o.customer} — {o.product}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <strong>Rs {o.amount}</strong>
                    <button
                      onClick={() => toggleStatus(o)}
                      style={{ border: 'none', padding: '7px 14px', borderRadius: '99px', cursor: 'pointer', fontWeight: 'bold', background: o.status === 'Delivered' ? '#dcfce7' : '#fef3c7', color: o.status === 'Delivered' ? '#16a34a' : '#d97706' }}
                    >
                      {o.status === 'Delivered' ? '✅ Delivered' : '⏳ Pending'}
                    </button>
                    <button style={del} onClick={() => deleteOrder(o.id)}>Delete</button>
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {page === 'Customers' && (
          <div>
            <h1 style={{ color: '#14532d' }}>👥 Customers</h1>
            <div style={card}>
              <input style={input} placeholder="Customer ka naam" value={cName} onChange={(e) => setCName(e.target.value)} />
              <input style={input} placeholder="Phone number" value={cPhone} onChange={(e) => setCPhone(e.target.value)} />
              <button style={btn} onClick={addCustomer}>Add Karo</button>
            </div>
            <div style={card}>
              {customers.length === 0 && <p style={{ color: '#65a30d' }}>Abhi koi customer nahi hai.</p>}
              {customers.map((c) => (
                <div key={c.id} style={row}>
                  <span>{c.name}</span>
                  <span>{c.phone}{' '}
                    <button style={del} onClick={() => deleteCustomer(c.id)}>Delete</button>
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {page === 'Messages' && (
          <div>
            <h1 style={{ color: '#14532d' }}>💬 AI Reply Generator</h1>
            <div style={card}>
  <h3 style={{ marginTop: 0, color: '#14532d' }}>Purani Chats ({chats.length})</h3>
  {chats.length === 0 && <p style={{ color: '#65a30d' }}>Abhi koi chat save nahi hai.</p>}
  {chats.map((c) => (
    <div key={c.id} style={row}>
      <span>{c.message}</span>
      <span style={{ color: '#65a30d', fontSize: '13px' }}>{new Date(c.created_at).toLocaleDateString()}</span>
    </div>
  ))}
</div>
            <div style={card}>
              <textarea value={customerMsg} onChange={(e) => setCustomerMsg(e.target.value)} placeholder="Customer ka message yahan likho, maslan: Delivery kitne din mein hogi?" rows={3} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #bbf7d0', fontSize: '15px', boxSizing: 'border-box' }} />
              <button style={{ ...btn, marginTop: '12px' }} onClick={generateReply}>Reply Banao</button>
              {reply && (
                <div style={{ marginTop: '16px', background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '16px', borderRadius: '10px' }}>
                  <p style={{ margin: 0 }}>{reply}</p>
                  <button onClick={() => navigator.clipboard.writeText(reply)} style={{ marginTop: '10px', padding: '8px 16px', border: 'none', borderRadius: '8px', background: '#14532d', color: 'white', cursor: 'pointer' }}>Copy Karo</button>
                  <a href={'https://wa.me/?text=' + encodeURIComponent(reply)} target="_blank" rel="noreferrer" style={{ marginTop: '10px', marginLeft: '10px', display: 'inline-block', padding: '8px 16px', borderRadius: '8px', background: '#25d366', color: 'white', textDecoration: 'none' }}>WhatsApp par Bhejo</a>
                </div>
              )}
            </div>
          </div>
        )}

        {page === 'Settings' && (
          <div>
            <h1 style={{ color: '#14532d' }}>⚙️ Settings</h1>
            <div style={card}>
              <p style={{ marginTop: 0 }}>Shop ka naam badlo:</p>
              <input style={input} value={newShop} onChange={(e) => setNewShop(e.target.value)} />
              <button style={btn} onClick={async () => { const { error } = await supabase.auth.updateUser({ data: { shop: newShop.trim() } }); if (error) { alert('Naam save nahi hua: ' + error.message); return; } localStorage.setItem('currentUser', newShop.trim()); window.location.reload(); }}>Save Karo</button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default Dashboard;