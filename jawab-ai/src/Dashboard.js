import React, { useState, useEffect} from 'react';
import { supabase } from './supaBaseClient';
import LiveChats from './LiveChats';
import TrainAI from './TrainAI';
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
  const [pStock, setPStock] = useState('');
  const [oCustomer, setOCustomer] = useState('');
  const [oProduct, setOProduct] = useState('');
  const [oAmount, setOAmount] = useState('');
  const [cName, setCName] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [customerMsg, setCustomerMsg] = useState('');
  const [reply, setReply] = useState('');
  const [history, setHistory] = useState([]);
  const [newShop, setNewShop] = useState(shop);
  const [chats, setChats] = useState([]);
const loadChats = async () => {
  const { data } = await supabase.from('chats').select('*').eq('customer_name', shop).order('created_at', { ascending: false });
  if (data) setChats(data);
};
    const clearChats = async () => {
    await supabase.from('chats').delete().eq('customer_name', shop);
    setChats([]);
    setHistory([]);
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
    supabase.from('products').insert([{ shop: shop, name: pName, price: Number(pPrice) , stock: Number(pStock) || 0 }]).then(({ error }) => { if (error) console.log(error); else loadProducts(); });
    setPName(''); setPPrice('');  setPStock('');
  };
const deleteProduct = async (id) => {
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) { console.log(error); alert('Delete nahi hua: ' + error.message); return; }
  loadProducts();
};
  const addOrder = () => {
  if (!oCustomer.trim() || !oProduct.trim() || !oAmount) return alert('Customer, product aur amount likho');

  const item = products.find(
    (p) => p.name.trim().toLowerCase() === oProduct.trim().toLowerCase()
  );

  if (!item) return alert('Ye product Products page mein nahi mila. Naam bilkul waisa hi likho jaisa wahan hai.');

  const currentStock = Number(item.stock ?? item.quantity ?? item.qty ?? 0);
  if (currentStock <= 0) return alert('Is product ka stock khatam hai, order add nahi hoga.');

  const updatedProducts = products.map((p) => {
    if (p.id !== item.id) return p;
    const updated = { ...p };
    if ('quantity' in p) updated.quantity = currentStock - 1;
    else if ('qty' in p) updated.qty = currentStock - 1;
    else updated.stock = currentStock - 1;
    return updated;
  });
const save = (key, value) => { localStorage.setItem(key, JSON.stringify(value)); };
  save('products', updatedProducts, setProducts);
  save('orders', [{ id: Date.now(), customer: oCustomer, product: oProduct, amount: Number(oAmount), status: 'Pending' }], setOrders);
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

  const generateReply = async () => {
  if (!customerMsg.trim()) return;
  setReply('Jawab ban raha hai...');
  const list = products.map(p => p.name + ' - Rs ' + p.price + ' - Stock ' + p.stock).join('\n');
  const prompt = 'Tum ' + shop + ' dukaan ke WhatsApp assistant ho. Customer ki zubaan mein jawab do, Roman Urdu mein likhe to Roman Urdu mein. Jawab chota rakho, 2-3 line. Sirf usi product ki baat karo jo customer ne poocha hai, saari list mat bhejo. Jo cheez list mein nahi, us ki price khud se mat banao, keh do ke maloom kar ke batate hain.\n\nProducts:\n' + list + '\n\nCustomer ka message: ' + customerMsg;
  let text = 'Maazrat, abhi jawab nahi ban saka. Thori dair baad phir try karein.';
  try {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=' + process.env.REACT_APP_GEMINI_API_KEY, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { maxOutputTokens: 2000 }
      })
    });
    const data = await res.json();
    if (data.candidates && data.candidates[0]) {
      text = data.candidates[0].content.parts.map(p => p.text).join('');
    } else {
      console.log(data);
    }
  } catch (e) {
    console.log(e);
  }
  setReply(text);
  supabase.from('chats').insert([{ customer_name: shop, message: customerMsg, reply: text }]).then(({ error }) => { if (error) console.log(error); else loadChats(); });
  const n = repliesUsed + 1;
  setRepliesUsed(n);
  localStorage.setItem('replies_' + shop, n);
};

  const menu = [
    ['Dashboard', '🏠'], ['Orders', '🛒'], ['Products', '📦'],
    ['Customers', '👥'], ['Messages', '💬'], ['Train AI', ''],
  ];

  const revenue = orders.reduce((sum, o) => sum + Number(o.amount), 0);
  const stats = [
    { label: 'Total Orders', value: orders.length },
    { label: 'Revenue', value: 'Rs ' + revenue },
    { label: 'Pending Orders', value: orders.filter((o) => o.status === 'Pending').length },
    { label: 'Products', value: products.length },
  ];

  const input = { padding: '12px', border: '1px solid #155e75', borderRadius: '8px', fontSize: '15px', marginRight: '10px', marginBottom: '10px' };
  const btn = { padding: '12px 20px', border: 'none', borderRadius: '8px', background: '#06b6d4', color: 'white', fontSize: '15px', cursor: 'pointer' };
  const card = { background: '#0f1b2d', padding: '24px', borderRadius: '14px', boxShadow: '0 2px 8px rgba(0,0,0,0.45)', marginBottom: '20px' };
  const row = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #1e293b' };
  const del = { border: 'none', background: '#2a1218', color: '#dc2626', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'Arial, sans-serif', background: '#070d1a' }}>
      <aside style={{ width: '230px', background: 'linear-gradient(180deg, #0f172a, #082f3a)', color: 'white', padding: '24px 16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <h2 style={{ margin: '0 0 4px' }}>💬 Jawab AI</h2>
        <p style={{ margin: '0 0 20px', color: '#7dd3fc', fontSize: '13px' }}>{shop}</p>

        {menu.map(([name, icon]) => (
          <button key={name} onClick={() => setPage(name)} style={{ textAlign: 'left', padding: '11px 14px', border: 'none', borderRadius: '8px', background: page === name ? '#0891b2' : 'transparent', color: 'white', fontSize: '15px', cursor: 'pointer' }}>
            {icon} {name}
          </button>
        ))}
         <button
  onClick={() => window.open('https://developers.facebook.com/apps', '_blank')}
  style={{ width: '100%', padding: '13px', border: 'none', borderRadius: '10px', background: '#25d366', color: 'white', fontSize: '15px', fontWeight: 'bold', cursor: 'pointer', marginTop: 'auto' }}
>
  💬 WhatsApp Joro
</button>
<p style={{ margin: '0', color: '#bbf7d0', fontSize: '12px', textAlign: 'center' }}>
  Abhi WhatsApp jura hua nahi hai
</p>
        <div style={{ marginTop: '12px', background: 'rgba(255,255,255,0.12)', padding: '16px', borderRadius: '12px' }}>
          <strong>Free Plan</strong>
          <p style={{ color: '#7dd3fc', fontSize: '13px' }}>{repliesUsed} / 50 replies used</p>
          <div style={{ height: '8px', background: 'rgba(255,255,255,0.25)', borderRadius: '99px' }}>
            <div style={{ width: Math.min(repliesUsed * 2, 100) + '%', height: '100%', background: '#67e8f9', borderRadius: '99px' }}></div>
          </div>
        </div>

        <button onClick={handleLogout} style={{ textAlign: 'left', padding: '11px 14px', border: '1px solid rgba(255,255,255,0.4)', borderRadius: '8px', background: 'transparent', color: 'white', fontSize: '15px', cursor: 'pointer' }}>
          🚪 Logout
        </button>
      </aside>

      <main style={{ flex: 1, padding: '32px' }}>
        {page === 'Dashboard' && (
          <div>
            <h1 style={{ margin: '0 0 6px', color: '#f1f5f9' }}>Welcome back 👋</h1>
            <p style={{ color: '#94a3b8', marginTop: 0 }}>{shop} ka dashboard</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', margin: '24px 0' }}>
              {stats.map((s) => (
                <div key={s.label} style={{ background: '#0f1b2d', padding: '20px', borderRadius: '14px', borderTop: '4px solid #0891b2', boxShadow: '0 2px 8px rgba(0,0,0,0.45)' }}>
                  <p style={{ margin: 0, color: '#7dd3fc', fontSize: '13px' }}>{s.label}</p>
                  <h2 style={{ margin: '8px 0 0', color: '#f1f5f9' }}>{s.value}</h2>
                </div>
              ))}
            </div>
            <div style={card}>
              <h3 style={{ marginTop: 0, color: '#f1f5f9' }}>Recent Orders</h3>
              {orders.length === 0 && <p style={{ color: '#7dd3fc' }}>Abhi koi order nahi hai.</p>}
              {orders.slice(0, 5).map((o) => (
                <div key={o.id} style={row}>
                  <span>{o.customer} — {o.product}</span>
                  <span style={{ color: o.status === 'Delivered' ? '#06b6d4' : '#d97706', fontWeight: 'bold' }}>{o.status}</span>
                  <strong>Rs {o.amount}</strong>
                </div>
              ))}
            </div>
          </div>
        )}

        {page === 'Products' && (
          <div>
            <h1 style={{ color: '#f1f5f9' }}>📦 Products</h1>
            <div style={card}>
              <input style={input} placeholder="Product ka naam" value={pName} onChange={(e) => setPName(e.target.value)} />
              <input style={input} type="number" placeholder="Price (Rs)" value={pPrice} onChange={(e) => setPPrice(e.target.value)} />
              <input style={input} type="number" placeholder="Stock" value={pStock} onChange={(e) => setPStock(e.target.value)} />
              <button style={btn} onClick={addProduct}>Add Karo</button>
            </div>
            <div style={card}>
              {products.length === 0 && <p style={{ color: '#7dd3fc' }}>Abhi koi product nahi hai.</p>}
              {products.map((p) => (
                <div key={p.id} style={row}>
                  <span>{p.name}</span>
                  <span><strong>Rs {p.price}</strong>{' '}
                 Stock: {p.stock ?? 0}{' '}
                    <button style={del} onClick={() => deleteProduct(p.id)}>Delete</button>
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {page === 'Orders' && (
          <div>
            <h1 style={{ color: '#f1f5f9' }}>🛒 Orders</h1>
            <div style={card}>
              <input style={input} placeholder="Customer ka naam" value={oCustomer} onChange={(e) => setOCustomer(e.target.value)} />
              <input style={input} placeholder="Product" value={oProduct} onChange={(e) => setOProduct(e.target.value)} />
              <input style={input} type="number" placeholder="Amount (Rs)" value={oAmount} onChange={(e) => setOAmount(e.target.value)} />
              <button style={btn} onClick={addOrder}>Order Add Karo</button>
            </div>
            <div style={card}>
              {orders.length === 0 && <p style={{ color: '#7dd3fc' }}>Abhi koi order nahi hai.</p>}
              {orders.map((o) => (
                <div key={o.id} style={row}>
                  <span>{o.customer} — {o.product}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <strong>Rs {o.amount}</strong>
                    <button
                      onClick={() => toggleStatus(o)}
                      style={{ border: 'none', padding: '7px 14px', borderRadius: '99px', cursor: 'pointer', fontWeight: 'bold', background: o.status === 'Delivered' ? '#1e293b' : '#33270e', color: o.status === 'Delivered' ? '#06b6d4' : '#d97706' }}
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
            <h1 style={{ color: '#f1f5f9' }}>👥 Customers</h1>
            <div style={card}>
              <input style={input} placeholder="Customer ka naam" value={cName} onChange={(e) => setCName(e.target.value)} />
              <input style={input} placeholder="Phone number" value={cPhone} onChange={(e) => setCPhone(e.target.value)} />
              <button style={btn} onClick={addCustomer}>Add Karo</button>
            </div>
            <div style={card}>
              {customers.length === 0 && <p style={{ color: '#7dd3fc' }}>Abhi koi customer nahi hai.</p>}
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
        {page === 'Live Chat' && <LiveChats />}
        {page === 'Train AI' && <TrainAI />}
        {page === 'Messages' && (
          <div>
            <h1 style={{ color: '#f1f5f9' }}>💬 AI Reply Generator</h1>
            <div style={card}>
  <h3 style={{ marginTop: 0, color: '#f1f5f9' }}>Purani Chats ({chats.length})</h3>
        <button onClick={clearChats} style={{ background: '#dc2626', color: 'white', border: 'none', padding: '8px 14px', borderRadius: '8px', marginBottom: '12px', cursor: 'pointer' }}>Chats saaf karo</button>
  {chats.length === 0 && <p style={{ color: '#7dd3fc' }}>Abhi koi chat save nahi hai.</p>}
  {chats.slice(-10).map((c) => (
    <div key={c.id} style={row}>
      <span>{c.message}</span>
      <span style={{ color: '#7dd3fc', fontSize: '13px' }}>{new Date(c.created_at).toLocaleDateString()}</span>
    </div>
  ))}
</div>
            <div style={card}>
              <textarea value={customerMsg} onChange={(e) => setCustomerMsg(e.target.value)} placeholder="Customer ka message yahan likho, maslan: Delivery kitne din mein hogi?" rows={3} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #155e75', fontSize: '15px', boxSizing: 'border-box' }} />
              <button style={{ ...btn, marginTop: '12px' }} onClick={generateReply}>Reply Banao</button>
              {reply && (
                <div style={{ marginTop: '16px', background: '#070d1a', border: '1px solid #155e75', padding: '16px', borderRadius: '10px' }}>
                  <p style={{ margin: 0 }}>{reply}</p>
                  <button onClick={() => navigator.clipboard.writeText(reply)} style={{ marginTop: '10px', padding: '8px 16px', border: 'none', borderRadius: '8px', background: '#f1f5f9', color: 'white', cursor: 'pointer' }}>Copy Karo</button>
                  <a href={'https://wa.me/' + (localStorage.getItem('bizPhone') || '').replace(/\D/g, '').replace(/^0/, '92') + '?text=' + encodeURIComponent(reply)} target="_blank" rel="noreferrer" style={{ marginTop: '10px', marginLeft: '10px', display: 'inline-block', padding: '8px 16px', borderRadius: '8px', background: '#25d366', color: 'white', textDecoration: 'none' }}>WhatsApp par Bhejo</a>
                </div>
              )}
            </div>
          </div>
        )}

        {page === 'Settings' && (
          <div>
            <h1 style={{ color: '#f1f5f9' }}>⚙️ Settings</h1>
            <div style={card}>
              <p style={{ marginTop: 0 }}>Shop ka naam badlo:</p>
               <input style={input} value={newShop} onChange={(e) => setNewShop(e.target.value)} />
              <p>WhatsApp number:</p>
<input style={input} placeholder="03xx xxxxxxx" defaultValue={localStorage.getItem('bizPhone') || ''} onChange={(e) => localStorage.setItem('bizPhone', e.target.value)} />
              <button style={btn} onClick={async () => { const { error } = await supabase.auth.updateUser({ data: { shop: newShop.trim() } }); if (error) { alert('Naam save nahi hua: ' + error.message); return; } localStorage.setItem('currentUser', newShop.trim()); window.location.reload(); }}>Save Karo</button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default Dashboard;


