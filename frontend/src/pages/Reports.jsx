import { useState } from 'react';
import api from '../api/axios';

function Reports() {
  // Which report tab is active
  const [activeTab, setActiveTab] = useState('stock-status');

  // Date picker — defaults to today
  const today = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(today);

  // Report data from the backend
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState('');

  const fetchReport = async () => {
    setLoading(true);
    setError('');
    setReportData(null);
    try {
      const endpoint =
        activeTab === 'stock-status'
          ? `/reports/daily-stock-status?date=${date}`
          : `/reports/daily-stockout?date=${date}`;

      const res = await api.get(endpoint);
      setReportData(res.data);
    } catch (err) {
      setError('Failed to load report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-green-800 mb-6">Reports</h2>

      {/* ── Tab switcher ── */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => { setActiveTab('stock-status'); setReportData(null); }}
          className={`px-4 py-2 rounded-lg font-medium transition ${
            activeTab === 'stock-status'
              ? 'bg-blue-700 text-white'
              : 'bg-white text-blue-700 border border-blue-700 hover:bg-blue-50'
          }`}
        >
          Daily Stock Status
        </button>
        <button
          onClick={() => { setActiveTab('stockout'); setReportData(null); }}
          className={`px-4 py-2 rounded-lg font-medium transition ${
            activeTab === 'stockout'
              ? 'bg-blue-700 text-white'
              : 'bg-white text-blue-700 border border-blue-700 hover:bg-blue-50'
          }`}
        >
          Daily Stock-Out Report
        </button>
      </div>

      {/* ── Date picker + Generate button ── */}
      <div className="bg-white rounded-xl shadow p-4 mb-6 flex flex-wrap items-end gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">Select Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
          />
        </div>
        <button
          onClick={fetchReport}
          disabled={loading}
          className="bg-green-700 hover:bg-green-800 text-white px-6 py-2 rounded-lg font-medium transition disabled:opacity-60"
        >
          {loading ? 'Loading...' : 'Generate Report'}
        </button>
      </div>

      {error && <p className="text-red-500 mb-4">{error}</p>}

      {/* ── Report Results ── */}
      {reportData && (
        <div className="bg-white rounded-xl shadow p-6">
          <p className="text-gray-500 text-sm mb-4">
            Report for: <span className="font-semibold text-gray-700">{reportData.date}</span>
          </p>

          {/* ── STOCK STATUS TABLE ── */}
          {activeTab === 'stock-status' && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-blue-700 text-white">
                  <tr>
                    <th className="px-4 py-3">#</th>
                    <th className="px-4 py-3">Spare Part</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Stock In (Today)</th>
                    <th className="px-4 py-3">Stock Out (Today)</th>
                    <th className="px-4 py-3">Remaining Qty</th>
                    <th className="px-4 py-3">Unit Price</th>
                    <th className="px-4 py-3">Total Value</th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.data.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="text-center py-6 text-gray-400">No data</td>
                    </tr>
                  ) : (
                    reportData.data.map((row, i) => (
                      <tr key={row.sparePartId} className="border-b hover:bg-gray-50">
                        <td className="px-4 py-3">{i + 1}</td>
                        <td className="px-4 py-3 font-medium">{row.spareName}</td>
                        <td className="px-4 py-3">{row.category}</td>
                        <td className="px-4 py-3 text-green-600">+{row.dailyStockIn}</td>
                        <td className="px-4 py-3 text-red-500">-{row.dailyStockOut}</td>
                        <td className="px-4 py-3 font-semibold">{row.remainingQuantity}</td>
                        <td className="px-4 py-3">{row.unitPrice.toLocaleString()} ETB</td>
                        <td className="px-4 py-3">{row.totalValue.toLocaleString()} ETB</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* DAILY STOCKOUT TABLE */}
          {activeTab === 'stockout' && (
            <>
              {/* Summary cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-green-50 rounded-lg p-4 text-center">
                  <p className="text-sm text-gray-500">Total Transactions</p>
                  <p className="text-2xl font-bold text-green-700">{reportData.totalRecords}</p>
                </div>
                <div className="bg-orange-50 rounded-lg p-4 text-center">
                  <p className="text-sm text-gray-500">Total Qty Out</p>
                  <p className="text-2xl font-bold text-orange-600">{reportData.totalQuantityOut}</p>
                </div>
                <div className="bg-green-50 rounded-lg p-4 text-center">
                  <p className="text-sm text-gray-500">Total Revenue</p>
                  <p className="text-2xl font-bold text-green-600">
                    {reportData.totalRevenue.toLocaleString()} ETB
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-green-700 text-white">
                    <tr>
                      <th className="px-4 py-3">#</th>
                      <th className="px-4 py-3">Spare Part</th>
                      <th className="px-4 py-3">Qty Out</th>
                      <th className="px-4 py-3">Unit Price</th>
                      <th className="px-4 py-3">Total Price</th>
                      <th className="px-4 py-3">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportData.data.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="text-center py-6 text-gray-400">
                          No stock-out records for this date
                        </td>
                      </tr>
                    ) : (
                      reportData.data.map((rec, i) => (
                        <tr key={rec._id} className="border-b hover:bg-gray-50">
                          <td className="px-4 py-3">{i + 1}</td>
                          <td className="px-4 py-3 font-medium">{rec.sparePartName}</td>
                          <td className="px-4 py-3">{rec.stockOutQuantity}</td>
                          <td className="px-4 py-3">{rec.stockOutUnitPrice.toLocaleString()} ETB</td>
                          <td className="px-4 py-3">{rec.stockOutTotalPrice.toLocaleString()} ETB</td>
                          <td className="px-4 py-3">{new Date(rec.stockOutDate).toLocaleDateString()}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default Reports;
