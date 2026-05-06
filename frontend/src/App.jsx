import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import CustomerRegistration from './assets/components/CustomerRegistration'
import CustomerLogin from './assets/components/CustomerLogin'
import Dashboard from './assets/components/Dashboard'

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/register" element={<CustomerRegistration />} />
        <Route path="/login" element={<CustomerLogin />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </Router>
  )
}
