import React, { useState } from 'react';
import { supabase } from './supaBaseClient';

function Login({ onLogin, goSignup }) {
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function login(e) {
    e.preventDefault();
    setError('');
    if (email.trim() === '' || pass.trim() === '') {
      setError('Email aur password dono likho');
      return;
    }
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: pass,
    });
    setLoading(false);
    if (error) {
      setError('Email ya password ghalat hai');
      return;
    }
    const shop = data.user.user_metadata.shop || data.user.email;
    localStorage.setItem('currentUser', shop);
    onLogin();
  }

  const inputStyle = {
    width: '100%', padding: '13px 14px', marginBottom: '14px',
    border: '1px solid #155e75', borderRadius: '10px',
    fontSize: '15px', boxSizing: 'border-box', outline: 'none',
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #f1f5f9, #06b6d4)', fontFamily: 'Arial, sans-serif', padding: '20px' }}>
      <form onSubmit={login} style={{ background: '#0f1b2d', padding: '40px 36px', borderRadius: '20px', width: '100%', maxWidth: '380px', boxShadow: '0 20px 50px rgba(0,0,0,0.25)' }}>
        <h1 style={{ margin: '0 0 6px', textAlign: 'center', color: '#f1f5f9' }}>💬 Jawab AI</h1>
        <h2 style={{ margin: '0 0 8px', textAlign: 'center', fontSize: '20px' }}>Welcome Back</h2>
        <p style={{ margin: '0 0 24px', textAlign: 'center', color: '#7dd3fc', fontSize: '14px' }}>Apne account mein login karo</p>

        <input style={inputStyle} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input style={inputStyle} type="password" placeholder="Password" value={pass} onChange={(e) => setPass(e.target.value)} />

        {error && (
          <p style={{ background: '#2a1218', color: '#dc2626', padding: '10px 14px', borderRadius: '8px', fontSize: '14px', marginTop: 0 }}>{error}</p>
        )}

        <button type="submit" disabled={loading} style={{ width: '100%', padding: '14px', border: 'none', borderRadius: '10px', background: '#06b6d4', color: 'white', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' }}>
          {loading ? 'Login ho raha hai...' : 'Login'}
        </button>

        <p style={{ textAlign: 'center', marginTop: '20px', color: '#64748b', fontSize: '14px' }}>
          Account nahi hai?{' '}
          <span onClick={goSignup} style={{ color: '#06b6d4', fontWeight: 'bold', cursor: 'pointer' }}>Sign Up</span>
        </p>
      </form>
    </div>
  );
}

export default Login;


