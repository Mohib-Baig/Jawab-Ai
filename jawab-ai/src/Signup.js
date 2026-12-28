import React, { useState } from 'react';
import { supabase } from './supaBaseClient';

function Signup({ goLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { shop: name.trim() } },
    });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    alert('Account ban gaya! Ab Login karo.');
    goLogin();
  };

  const inputStyle = {
    width: '100%', padding: '13px 14px', marginBottom: '14px',
    border: '1px solid #155e75', borderRadius: '10px',
    fontSize: '15px', boxSizing: 'border-box', outline: 'none',
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #f1f5f9, #06b6d4)', fontFamily: 'Arial, sans-serif', padding: '20px' }}>
      <form onSubmit={handleSubmit} style={{ background: '#0f1b2d', padding: '40px 36px', borderRadius: '20px', width: '100%', maxWidth: '380px', boxShadow: '0 20px 50px rgba(0,0,0,0.25)' }}>
        <h1 style={{ margin: '0 0 6px', textAlign: 'center', color: '#f1f5f9' }}>💬 Jawab AI</h1>
        <h2 style={{ margin: '0 0 8px', textAlign: 'center', fontSize: '20px' }}>Create Account</h2>
        <p style={{ margin: '0 0 24px', textAlign: 'center', color: '#7dd3fc', fontSize: '14px' }}>Apni shop ke liye account banao</p>

        <input style={inputStyle} type="text" placeholder="Shop Name" value={name} onChange={(e) => setName(e.target.value)} required />
        <input style={inputStyle} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input style={inputStyle} type="password" placeholder="Password (kam se kam 6 harf)" value={password} onChange={(e) => setPassword(e.target.value)} required />

        {error && (
          <p style={{ background: '#2a1218', color: '#dc2626', padding: '10px 14px', borderRadius: '8px', fontSize: '14px', marginTop: 0 }}>{error}</p>
        )}

        <button type="submit" disabled={loading} style={{ width: '100%', padding: '14px', border: 'none', borderRadius: '10px', background: '#06b6d4', color: 'white', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' }}>
          {loading ? 'Account ban raha hai...' : 'Sign Up'}
        </button>

        <p style={{ textAlign: 'center', marginTop: '20px', color: '#64748b', fontSize: '14px' }}>
          Pehle se account hai?{' '}
          <span onClick={goLogin} style={{ color: '#06b6d4', fontWeight: 'bold', cursor: 'pointer' }}>Login</span>
        </p>
      </form>
    </div>
  );
}

export default Signup;


