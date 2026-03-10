import { useState, useEffect } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import AppRoute from './routes/appRoute';
import { refreshOnStartup, isRemembered } from './utils/tokenStorage';
import './App.css';

// AnimatePresence needs useLocation — so we wrap it in a child component
function AnimatedRoutes() {
  const location = useLocation();

  return (
    // AnimatePresence watches for components mounting/unmounting
    // mode="wait" means: finish exit animation before starting enter animation
    <AnimatePresence mode="wait">
      <AppRoute key={location.pathname} />
    </AnimatePresence>
  );
}

function App() {
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const tryRestore = async () => {
      if (isRemembered()) {
        await refreshOnStartup();
      }
      setChecking(false);
    };
    tryRestore();
  }, []);

  if (checking) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: '#f4f6fb',
        fontSize: '18px',
        color: '#4f46e5'
      }}>
        Loading...
      </div>
    );
  }

  return (
    <BrowserRouter>
      <AnimatedRoutes />
    </BrowserRouter>
  );
}

export default App;