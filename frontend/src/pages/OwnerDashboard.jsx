import React, { useEffect, useState } from 'react';
import axiosInstance from '../api/axiosInstance';

const OwnerDashboard = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axiosInstance.get('/owner/dashboard');
        setData(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="p-8 text-gray-500 text-sm">Loading...</div>;
  if (error) return <div className="p-8 text-red-600 text-sm">{error}</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold mb-1">{data.store.name}</h1>
      <p className="text-sm text-gray-500 mb-6">{data.store.address}</p>

      <div className="grid sm:grid-cols-2 gap-4 mb-8">
        <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
          <p className="text-sm text-gray-500">Average Rating</p>
          <p className="text-3xl font-semibold mt-1">{data.averageRating ?? 'No ratings yet'}</p>
        </div>
        <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
          <p className="text-sm text-gray-500">Total Ratings</p>
          <p className="text-3xl font-semibold mt-1">{data.totalRatings}</p>
        </div>
      </div>

      <h2 className="text-lg font-semibold mb-3">Customer Feedback</h2>
      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-gray-500">
            <tr>
              <th className="px-4 py-2">Name</th>
              <th className="px-4 py-2">Email</th>
              <th className="px-4 py-2">Rating</th>
              <th className="px-4 py-2">Submitted</th>
            </tr>
          </thead>
          <tbody>
            {data.raters.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-4 text-center text-gray-400">
                  No ratings submitted yet.
                </td>
              </tr>
            ) : (
              data.raters.map((r) => (
                <tr key={r.ratingId} className="border-t border-gray-100">
                  <td className="px-4 py-2">{r.user.name}</td>
                  <td className="px-4 py-2">{r.user.email}</td>
                  <td className="px-4 py-2 font-medium">{r.value} ★</td>
                  <td className="px-4 py-2 text-gray-500">{new Date(r.submittedAt).toLocaleDateString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OwnerDashboard;
