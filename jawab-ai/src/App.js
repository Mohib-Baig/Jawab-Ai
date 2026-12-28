import { useState, useEffect } from 'react';
import './App.css';
import Dashboard from './Dashboard';
import Login from './Login';
import Signup from './Signup';
import { supabase } from './supaBaseClient';

function App() {
  const [page, setPage] = useState("login");
  const [loggedIn, setLoggedIn] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        const shop = data.session.user.user_metadata.shop || data.session.user.email;
        localStorage.setItem('currentUser', shop);
        setLoggedIn(true);
      }
      setChecking(false);
    });
  }, []);

  async function logout() {
    await supabase.auth.signOut();
    localStorage.removeItem('currentUser');
    setLoggedIn(false);
    setPage("login");
  }

  if (checking) {
    return <p style={{ textAlign: 'center', marginTop: '40vh', fontFamily: 'Arial' }}>Load ho raha hai...</p>;
  }

  if (!loggedIn) {
    if (page === "signup") {
      return <Signup onSignup={() => setLoggedIn(true)} goLogin={() => setPage("login")} />;
    }
    return <Login onLogin={() => setLoggedIn(true)} goSignup={() => setPage("signup")} />;
  }

  return <Dashboard onLogout={logout} />;
}

export default App;


