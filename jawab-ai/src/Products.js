import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';

function Products() {
  const [products, setProducts] = useState([]);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadProducts = async () => {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) alert('Products load nahi hue: ' + error.message);
    else setProducts(data || []);
    setLoading(false);
  };

  useEffect(() => { loadProducts(); }, []);

  const addProduct = async () => {
    if (!name.trim() || !price) return alert('Naam aur price likho');
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return alert('Pehle login karo');
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const { error } = await supabase.from('products').insert({
      user_id: user.id,
      shop: currentUser.shop || '',
      name: name.trim(),
      price: Number(price),
      stock: Number(stock) || 0,
    });
    if (error) return alert('Product save nahi hua: ' + error.message);
    setName(''); setPrice(''); setStock('');
    loadProducts();
  };

  const deleteProduct = async (id) => {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) return alert('Delete nahi hua: ' + error.message);
    setProducts(products.filter((p) => p.id !== id));
  };

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const inputStyle = {
    padding: '12px', borderRadius: '10px', fontSize: '15px',
    background: '#0b1626', color: '#f1f5f9', border: '1px solid #1e3a4c',
  };

  return (
    <div>
      <h2 style={{ color: '#f1f5f9', marginBottom: '4px' }}>Products</h2>
      <p style={{ color: '#94a3b8', marginTop: 0 }}>Apni dukaan ki cheezein yahan rakho, AI inhi se jawab dega.</p>

      <div style={{ background: '#0f1b2d', borderRadius: '14px', padding: '20px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <input style={{ ...inputStyle, flex: 2 }} placeholder="Product ka naam" value={name} onChange={(e) => setName(e.target.value)} />
          <input style={{ ...inputStyle, flex: 1 }} placeholder="Price" type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
          <input style={{ ...inputStyle, flex: 1 }} placeholder="Stock" type="number" value={stock} onChange={(e) => setStock(e.target.value)} />
          <button onClick={addProduct} style={{ background: '#0891b2', color: 'white', border: 'none', borderRadius: '10px', padding: '12px 20px', fontWeight: 'bold', cursor: 'pointer' }}>
            + Add Karo
          </button>
        </div>
      </div>

      <input style={{ ...inputStyle, width: '100%', boxSizing: 'border-box', marginBottom: '16px' }} placeholder="Product dhoondo..." value={search} onChange={(e) => setSearch(e.target.value)} />

      {loading && <p style={{ color: '#94a3b8' }}>Load ho raha hai...</p>}

      {filtered.map((p) => (
        <div key={p.id} style={{ background: '#0f1b2d', borderRadius: '14px', padding: '16px 20px', marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <strong style={{ color: '#f1f5f9' }}>{p.name}</strong>
            <p style={{ color: '#7dd3fc', margin: '4px 0 0' }}>Rs {p.price} · Stock: {p.stock}</p>
          </div>
          <button onClick={() => deleteProduct(p.id)} style={{ background: 'transparent', border: 'none', color: '#dc2626', cursor: 'pointer', fontWeight: 'bold' }}>
            Delete
          </button>
        </div>
      ))}

      {!loading && filtered.length === 0 && <p style={{ color: '#94a3b8' }}>Koi product nahi hai.</p>}
    </div>
  );
}

export default Products;