import { useState, useEffect } from 'react';
import api from '../api/axios';

function StockIn() {
  const [form, setForm] = useState({ sparePartId: '', stockInQuantity: '', stockInDate: '' });
  const [spareParts, setSpareParts] = useState([]); // dropdown options
  const [records, setRecords] = useState([]);        // table data
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchSpareParts();
    fetchRecords();
  }, []);

  // Load spare parts for the dropdown
  const fetchSpareParts = async () => {
    try {
      const res = await api.get('/spare-parts');
      setSpareParts(res.data.data);
    } catch (err) {
      console.error('Failed to load spare parts');
    }
  };

  // Load all stock-in records for the table
  const fetchRecords = async () => {
    try {
      const res = await api.get('/stock-in');
      setRecords(res.data.data);
    } catch (err) {
      console.error('Failed to load stock-in records');
    }
  };

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: '', type: '' });
    try {
      await api.post('/stock-in', {
        sparePartId: form.sparePartId,
        stockInQuantity: Number(form.stockInQuantity),
        stockInDate: form.stockInDate || undefined,
      });
      setMessage({ text: 'Stock-in recorded successfully!', type: 'success' });
      setForm({ sparePartId: '', stockInQuantity: '', stockInDate: '' });
      fetchRecords();   // refresh table
      fetchSpareParts(); // refresh dropdown (quantity may have changed)
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Failed to record stock-in', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-green-800 mb-6">Stock In</h2>

      {/* ── Input Form ── */}
      <div className="bg-white rounded-xl shadow p-6 mb-8">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Record Stock In</h3>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          {/* Spare part dropdown */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Spare Part</label>
            <select
              name="sparePartId"
              value={form.sparePartId}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
            >
              <option value=""> --Select Spare Part --</option>
              {spareParts.map(part => (
                <option key={part._id} value={part._id}>
                  {part.name} (In stock: {part.quantity})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Quantity Received</label>
            <input
              type="number"
              name="stockInQuantity"
              value={form.stockInQuantity}
              onChange={handleChange}
              required
              min="1"
              placeholder="0"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Date</label>
            <input
              type="date"
              name="stockInDate"
              value={form.stockInDate}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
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
              {loading ? 'Saving...' : 'Record Stock In'}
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
              <th className="px-4 py-3">Spare Part</th>
              <th className="px-4 py-3">Quantity In</th>
              <th className="px-4 py-3">Date</th>
            </tr>
          </thead>
          <tbody>
            {records.length === 0 ? (
              <tr>
                <td colSpan="4" className="text-center py-6 text-gray-400">No stock-in records found</td>
              </tr>
            ) : (
              records.map((rec, index) => (
                <tr key={rec._id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3">{index + 1}</td>
                  <td className="px-4 py-3 font-medium">{rec.sparePartName}</td>
                  <td className="px-4 py-3">{rec.stockInQuantity}</td>
                  <td className="px-4 py-3">{new Date(rec.stockInDate).toLocaleDateString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default StockIn;
