import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const API = 'http://localhost:3000/api/customers'

export default function Dashboard() {
  const [customers, setCustomers] = useState([])
  const [editCustomer, setEditCustomer] = useState(null)
  const [editForm, setEditForm] = useState({ customerName: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  const token = localStorage.getItem('token')

  const authHeaders = {
    headers: { Authorization: `Bearer ${token}` },
  }

  const fetchCustomers = async () => {
    try {
      const response = await axios.get(API, authHeaders)
      setCustomers(response.data)
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 400) {
        // Token expired or missing — redirect to login
        localStorage.removeItem('token')
        navigate('/login')
      } else {
        setError('Failed to load customers.')
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!token) {
      navigate('/login')
      return
    }
    fetchCustomers()
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    navigate('/login')
  }

  // Edit
  const openEdit = (customer) => {
    setEditCustomer(customer)
    setEditForm({ customerName: customer.customerName, email: customer.email, password: '' })
  }

  const closeEdit = () => {
    setEditCustomer(null)
    setEditForm({ customerName: '', email: '', password: '' })
  }

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value })
  }

  const handleEditSubmit = async (e) => {
    e.preventDefault()
    try {
      await axios.put(`${API}/${editCustomer._id}`, editForm, authHeaders)
      closeEdit()
      fetchCustomers()
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed.')
    }
  }

  // Delete
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this customer?')) return
    try {
      await axios.delete(`${API}/${id}`, authHeaders)
      fetchCustomers()
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed.')
    }
  }

  return (
    <div className="bg-gray-100 min-h-screen">
      {/* Navbar */}
      <nav className="bg-white shadow px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-blue-600">Customer Dashboard</h1>
        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded text-sm"
        >
          Logout
        </button>
      </nav>

      <div className="p-6">
        {error && (
          <div className="bg-red-100 text-red-700 px-4 py-2 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-center text-gray-500 mt-10">Loading customers...</p>
        ) : (
          <div className="bg-white rounded shadow overflow-x-auto">
            <table className="min-w-full text-sm text-left">
              <thead className="bg-blue-500 text-white">
                <tr>
                  <th className="px-6 py-3">#</th>
                  <th className="px-6 py-3">Customer Name</th>
                  <th className="px-6 py-3">Email</th>
                  <th className="px-6 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-6 text-center text-gray-400">
                      No customers found.
                    </td>
                  </tr>
                ) : (
                  customers.map((customer, index) => (
                    <tr key={customer._id} className="border-b hover:bg-gray-50">
                      <td className="px-6 py-3 text-gray-500">{index + 1}</td>
                      <td className="px-6 py-3 font-medium">{customer.customerName}</td>
                      <td className="px-6 py-3 text-gray-600">{customer.email}</td>
                      <td className="px-6 py-3 text-center space-x-2">
                        <button
                          onClick={() => openEdit(customer)}
                          className="bg-yellow-400 hover:bg-yellow-500 text-white px-3 py-1 rounded text-xs"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(customer._id)}
                          className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-xs"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editCustomer && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded shadow-lg p-8 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Edit Customer</h2>
            <form onSubmit={handleEditSubmit}>
              <input
                type="text"
                name="customerName"
                placeholder="Customer Name"
                value={editForm.customerName}
                onChange={handleEditChange}
                className="border border-gray-300 p-2 w-full mb-4 rounded"
                required
              />
              <input
                type="email"
                name="email"
                placeholder="Email"
                value={editForm.email}
                onChange={handleEditChange}
                className="border border-gray-300 p-2 w-full mb-4 rounded"
                required
              />
              <input
                type="password"
                name="password"
                placeholder="New Password (leave blank to keep current)"
                value={editForm.password}
                onChange={handleEditChange}
                className="border border-gray-300 p-2 w-full mb-4 rounded"
              />
              <div className="flex gap-3">
                <button
                  type="submit"
                  className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded flex-1"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={closeEdit}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
