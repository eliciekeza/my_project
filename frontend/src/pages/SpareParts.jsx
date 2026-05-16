import { useState, useEffect } from 'react';
import api from '../api/axios';

function SpareParts() {
  // Form state — holds what the user types
  const [form, setForm] = useState({ name: '', category: '', quantity: '', unitPrice: '' });

  // List of spare parts fetched from the database
  const [parts, setParts] = useState([]);

  // For showing success or error messages
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);

  // Load spare parts when the page opens
  useEffect(() => {
    fetchParts();
  }, []);

  const fetchParts = async () => {
    try {
      const res = await api.get('/spare-parts');
      setParts(res.data.data);
    } catch (err) {
      console.error('Failed to load spare parts');
    }
  };

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  // Auto-calculate total price as user types
  const totalPrice =
    form.quantity && form.unitPrice
      ? (Number(form.quantity) * Number(form.unitPrice)).toFixed(2)
      : '0.00';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: '', type: '' });
    try {
      await api.post('/spare-parts', {
        name: form.name,
        category: form.category,
        quantity: Number(form.quantity),
        unitPrice: Number(form.unitPrice),
      });
      setMessage({ text: 'Spare part added successfully!', type: 'success' });
      setForm({ name: '', category: '', quantity: '', unitPrice: '' }); // reset form
      fetchParts(); // refresh the table
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Failed to add spare part', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-green-800 mb-6">Spare Parts</h2>

      {/* ── Input Form ── */}
      <div className="bg-white rounded-xl shadow p-6 mb-8">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Add New Spare Part</h3>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Part Name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              placeholder="e.g battery"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Category</label>
            <input
              name="category"
              value={form.category}
              onChange={handleChange}
              required
              placeholder="e.g Brakes"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Quantity</label>
            <input
              type="number"
              name="quantity"
              value={form.quantity}
              onChange={handleChange}
              required
              min="0"
              placeholder="0"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Unit Price (ETB)</label>
            <input
              type="number"
              name="unitPrice"
              value={form.unitPrice}
              onChange={handleChange}
              required
              min="0"
              placeholder="0.00"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
            />
          </div>

          {/* Total price is calculated automatically — read only */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Total Price </label>
            <input
              value={totalPrice}
              readOnly
              className="w-full border border-gray-200 bg-gray-50 rounded-lg px-3 py-2 text-gray-500"
            />
          </div>

          <div className="sm:col-span-2">
            {message.text && (
              <p className={`text-sm mb-2 ${message.type === 'success' ? 'text-blue-600' : 'text-red-500'}`}>
                {message.text}
              </p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="bg-green-700 hover:bg-green-800 text-white px-6 py-2 rounded-lg font-medium transition disabled:opacity-60"
            >
              {loading ? 'Saving...' : 'Add Spare Part'}
            </button>
          </div>
        </form>
      </div>

      {/* ── Data Table ── */}
      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-green-700 text-white">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Quantity</th>
              <th className="px-4 py-3">Unit Price</th>
              <th className="px-4 py-3">Total Price</th>
            </tr>
          </thead>
          <tbody>
            {parts.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center py-6 text-gray-400">No spare parts found</td>
              </tr>
            ) : (
              parts.map((part, index) => (
                <tr key={part._id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3">{index + 1}</td>
                  <td className="px-4 py-3 font-medium">{part.name}</td>
                  <td className="px-4 py-3">{part.category}</td>
                  <td className="px-4 py-3">{part.quantity}</td>
                  <td className="px-4 py-3">{part.unitPrice.toLocaleString()} ETB</td>
                  <td className="px-4 py-3">{part.totalPrice.toLocaleString()} ETB</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default SpareParts;
