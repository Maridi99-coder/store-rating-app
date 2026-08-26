import React, { useEffect, useState, useCallback } from 'react';
import axiosInstance from '../api/axiosInstance';
import StarRating from '../components/StarRating';
import { Search } from 'lucide-react';

const UserStoreList = () => {
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStores = useCallback(async (q = '') => {
    setLoading(true);
    setError('');
    try {
      const { data } = await axiosInstance.get('/stores', { params: q ? { search: q } : {} });
      setStores(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load stores');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchStores(search);
  };

  const handleRate = async (storeId, value) => {
    try {
      await axiosInstance.post(`/stores/${storeId}/rate`, { value });
      setStores((prev) =>
        prev.map((s) => (s.id === storeId ? { ...s, userSubmittedRating: value } : s))
      );
      fetchStores(search); // refresh overall rating too
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit rating');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold mb-6">Browse Stores</h1>

      <form onSubmit={handleSearch} className="flex gap-2 mb-6 max-w-md">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name or address..."
            className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button type="submit" className="bg-brand-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-brand-700">
          Search
        </button>
      </form>

      {error && <div className="text-sm text-red-600 bg-red-50 p-2 rounded mb-4">{error}</div>}
      {loading ? (
        <div className="text-gray-500 text-sm">Loading stores...</div>
      ) : stores.length === 0 ? (
        <div className="text-gray-500 text-sm">No stores found.</div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {stores.map((store) => (
            <div key={store.id} className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm">
              <h2 className="font-semibold text-lg mb-1">{store.name}</h2>
              <p className="text-sm text-gray-500 mb-3">{store.address}</p>
              <div className="flex items-center justify-between text-sm mb-3">
                <span className="text-gray-600">
                  Overall: <span className="font-medium">{store.overallRating ?? 'No ratings yet'}</span>
                </span>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-1">
                  {store.userSubmittedRating ? 'Your rating (tap to change):' : 'Rate this store:'}
                </p>
                <StarRating
                  currentRating={store.userSubmittedRating || 0}
                  onRatingSubmit={(value) => handleRate(store.id, value)}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserStoreList;
