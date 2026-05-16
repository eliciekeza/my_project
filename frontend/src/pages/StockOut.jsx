import { useState, useEffect } from 'react';
import api from '../api/axios';

function StockOut() {
  const [form, setForm] = useState({
    sparePartId: '', stockOutQuantity: '', stockOutUnitPrice: '', stockOutDate: ''
  });
  const [spareParts, setSpareParts] = useState([]);
  const [records, setRecords]       = useState([]);
  const [message, setMessage]       = useState({ text: '', type: '' });
  const [loading, setLoading]       = useState(false);

  // editingId — when set, the form is in "edit mode" for that record
  const [editingId, setEditingId]   = useState(null);

  useEffect(() => {
    fetchSpareParts();
    fetchRecords();
  }, []);

  const fetchSpareParts = async () => {
    const res = await api.get('/spare-parts');
    setSpareParts(res.data.data);
  };

  const fetchRecords = async () => {
    const res = await api.get('/stock-out');
    setRecords(res.data.data);
  };

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  // Auto-calculate total price
  const totalPrice =
    form.stockOutQuantity && form.stockOutUnitPrice
      ? (Number(form.stockOutQuantity) * Number(form.stockOutUnitPrice)).toFixed(2)
      : '0.00';

  // ── INSERT ──
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: '', type: '' });
    try {
      await api.post('/stock-out', {
        sparePartId: form.sparePartId,
        stockOutQuantity: Number(form.stockOutQuantity),
        stockOutUnitPrice: Number(form.stockOutUnitPrice),
        stockOutDate: form.stockOutDate || undefined,
      });
      setMessage({ text: 'Stock-out recorded successfully!', type: 'success' });
      resetForm();
      fetchRecords();
      fetchSpareParts();
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Failed to record stock-out', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  // ── LOAD record into form for editing ──
  const handleEdit = (rec) => {
    setEditingId(rec._id);
    setForm({
      sparePartId: rec.sparePart?._id || rec.sparePart,
      stockOutQuantity: rec.stockOutQuantity,
      stockOutUnitPrice: rec.stockOutUnitPrice,
      stockOutDate: rec.stockOutDate?.split('T')[0] || '',
    });
    setMessage({ text: '', type: '' });
    window.scrollTo({ top: 0, behavior: 'smooth' }); // scroll up to form
  };

  // ── UPDATE ──
  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: '', type: '' });
    try {
      await api.put(`/stock-out/${editingId}`, {
        stockOutQuantity: Number(form.stockOutQuantity),
        stockOutUnitPrice: Number(form.stockOutUnitPrice),
        stockOutDate: form.stockOutDate || undefined,
      });
      setMessage({ text: 'Record updated successfully!', type: 'success' });
      resetForm();
      fetchRecords();
      fetchSpareParts();
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Update failed', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  // ── DELETE ──
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this stock-out record?')) return;
    try {
      await api.delete(`/stock-out/${id}`);
      setMessage({ text: 'Record deleted.', type: 'success' });
      fetchRecords();
      fetchSpareParts();
    } catch (err) {
      setMessage({ text: 'Delete failed', type: 'error' });
    }
  };

  const resetForm = () => {
    setForm({ sparePartId: '', stockOutQuantity: '', stockOutUnitPrice: '', stockOutDate: '' });
    setEditingId(null);
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-green-800 mb-6">Stock Out</h2>

      {/* ── Input / Edit Form ── */}
      <div className="bg-white rounded-xl shadow p-6 mb-8">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">
          {editingId ? ' Edit Stock-Out Record' : 'Record Stock Out'}
        </h3>

        <form onSubmit={editingId ? handleUpdate : handleSubmit}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          {/* Spare part dropdown — disabled in edit mode (can't change the part) */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Spare Part</label>
            <select
              name="sparePartId"
              value={form.sparePartId}
              onChange={handleChange}
              required
              disabled={!!editingId}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400 disabled:bg-gray-100"
            >
              <option value="">-- Select Spare Part --</option>
              {spareParts.map(part => (
                <option key={part._id} value={part._id}>
                  {part.name} (In stock: {part.quantity})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Quantity Out</label>
            <input
              type="number"
              name="stockOutQuantity"
              value={form.stockOutQuantity}
              onChange={handleChange}
              required
              min="1"
              placeholder="0"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Unit Price (ETB)</label>
            <input
              type="number"
              name="stockOutUnitPrice"
              value={form.stockOutUnitPrice}
              onChange={handleChange}
              required
              min="0"
              placeholder="0.00"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
            />
          </div>

          {/* Auto-calculated total */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Total Price (ETB)</label>
            <input
              value={totalPrice}
              readOnly
              className="w-full border border-gray-200 bg-gray-50 rounded-lg px-3 py-2 text-gray-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Date</label>
            <input
              type="date"
              name="stockOutDate"
              value={form.stockOutDate}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
            />
          </div>

          <div className="sm:col-span-2 flex gap-3 items-center flex-wrap">
            {message.text && (
              <p className={`text-sm w-full ${message.type === 'success' ? 'text-green-600' : 'text-red-500'}`}>
                {message.text}
              </p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="bg-green-700 hover:bg-green-800 text-white px-6 py-2 rounded-lg font-medium transition disabled:opacity-60"
            >
              {loading ? 'Saving...' : editingId ? 'Update Record' : 'Record Stock Out'}
            </button>

            {/* Cancel edit button */}
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="bg-gray-400 hover:bg-gray-500 text-white px-4 py-2 rounded-lg transition"
              >
                Cancel
              </button>
            )}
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
              <th className="px-4 py-3">Qty Out</th>
              <th className="px-4 py-3">Unit Price</th>
              <th className="px-4 py-3">Total Price</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {records.length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center py-6 text-gray-400">No stock-out records found</td>
              </tr>
            ) : (
              records.map((rec, index) => (
                <tr key={rec._id} className={`border-b hover:bg-gray-50 ${editingId === rec._id ? 'bg-yellow-50' : ''}`}>
                  <td className="px-4 py-3">{index + 1}</td>
                  <td className="px-4 py-3 font-medium">{rec.sparePartName}</td>
                  <td className="px-4 py-3">{rec.stockOutQuantity}</td>
                  <td className="px-4 py-3">{rec.stockOutUnitPrice.toLocaleString()} ETB</td>
                  <td className="px-4 py-3">{rec.stockOutTotalPrice.toLocaleString()} ETB</td>
                  <td className="px-4 py-3">{new Date(rec.stockOutDate).toLocaleDateString()}</td>
                  <td className="px-4 py-3 flex gap-2">
                    <button
                      onClick={() => handleEdit(rec)}
                      className="bg-yellow-300 hover:bg-yellow-500 text-white px-3 py-1 rounded text-xs transition"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(rec._id)}
                      className="bg-red-300 hover:bg-red-600 text-white px-3 py-1 rounded text-xs transition"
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
    </div>
  );
}

export default StockOut;
