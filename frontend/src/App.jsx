import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import api from './api/axios';

import Login from './pages/Login';
import Register from './pages/Register';
import Layout from './components/Layout';
import SpareParts from './pages/SpareParts';
import StockIn from './pages/StockIn';
import StockOut from './pages/StockOut';
import Reports from './pages/Reports';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check if user is already logged in (session still active)
  useEffect(() => {
    api.get('/auth/me')
      .then(res => {
        if (res.data.loggedIn) setUser(res.data.username);
      })
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-gray-500 text-lg">Loading...</p>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/login"    element={!user ? <Login setUser={setUser} />    : <Navigate to="/" />} />
        <Route path="/register" element={!user ? <Register />                   : <Navigate to="/" />} />

        {/* Protected routes — wrapped in Layout (navbar) */}
        <Route element={user ? <Layout user={user} setUser={setUser} /> : <Navigate to="/login" />}>
          <Route path="/"           element={<Navigate to="/spare-parts" />} />
          <Route path="/spare-parts" element={<SpareParts />} />
          <Route path="/stock-in"    element={<StockIn />} />
          <Route path="/stock-out"   element={<StockOut />} />
          <Route path="/reports"     element={<Reports />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
