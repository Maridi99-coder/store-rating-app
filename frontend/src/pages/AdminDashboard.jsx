import React, { useEffect, useState, useCallback } from 'react';
import axiosInstance from '../api/axiosInstance';
import { Users, Store, Star, Plus, X } from 'lucide-react';

const emptyUserForm = { name: '', email: '', address: '', password: '', role: 'NORMAL_USER' };
const emptyStoreForm = { name: '', email: '', address: '', ownerName: '', ownerEmail: '', ownerPassword: '' };

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [tab, setTab] = useState('users'); // users | stores
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [userFilters, setUserFilters] = useState({ search: '', role: '', sortBy: 'name', order: 'asc' });
  const [storeFilters, setStoreFilters] = useState({ search: '', sortBy: 'name', order: 'asc' });
  const [showUserModal, setShowUserModal] = useState(false);
  const [showStoreModal, setShowStoreModal] = useState(false);
  const [userForm, setUserForm] = useState(emptyUserForm);
  const [storeForm, setStoreForm] = useState(emptyStoreForm);
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    const { data } = await axiosInstance.get('/admin/dashboard-stats');
    setStats(data);
  }, []);

  const loadUsers = useCallback(async () => {
    const params = {};
    if (userFilters.search) params.search = userFilters.search;
    if (userFilters.role) params.role = userFilters.role;
    params.sortBy = userFilters.sortBy;
    params.order = userFilters.order;
    const { data } = await axiosInstance.get('/admin/users', { params });
    setUsers(data);
  }, [userFilters]);

  const loadStores = useCallback(async () => {
    const params = {};
    if (storeFilters.search) params.search = storeFilters.search;
    params.sortBy = storeFilters.sortBy;
    params.order = storeFilters.order;
    const { data } = await axiosInstance.get('/admin/stores', { params });
    setStores(data);
  }, [storeFilters]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await Promise.all([loadStats(), loadUsers(), loadStores()]);
      setLoading(false);
    })();
  }, []); // eslint-disable-line

  useEffect(() => {
    loadUsers();
  }, [userFilters, loadUsers]);

  useEffect(() => {
    loadStores();
  }, [storeFilters, loadStores]);

  const toggleSort = (filters, setFilters, field) => {
    setFilters((prev) => ({
      ...prev,
      sortBy: field,
      order: prev.sortBy === field && prev.order === 'asc' ? 'desc' : 'asc'
    }));
  };

  const submitUser = async (e) => {
    e.preventDefault();
    setFormError('');
    try {
      await axiosInstance.post('/admin/users', userForm);
      setShowUserModal(false);
      setUserForm(emptyUserForm);
      await Promise.all([loadStats(), loadUsers()]);
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      setFormError(apiErrors ? apiErrors.map((x) => x.msg).join(' ') : err.response?.data?.message || 'Failed');
    }
  };

  const submitStore = async (e) => {
    e.preventDefault();
    setFormError('');
    try {
      await axiosInstance.post('/admin/stores', storeForm);
      setShowStoreModal(false);
      setStoreForm(emptyStoreForm);
      await Promise.all([loadStats(), loadStores(), loadUsers()]);
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      setFormError(apiErrors ? apiErrors.map((x) => x.msg).join(' ') : err.response?.data?.message || 'Failed');
    }
  };

  if (loading) return <div className="p-8 text-gray-500 text-sm">Loading dashboard...</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold mb-6">Admin Dashboard</h1>

      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        <StatCard icon={<Users className="w-5 h-5" />} label="Total Users" value={stats.totalUsers} />
        <StatCard icon={<Store className="w-5 h-5" />} label="Total Stores" value={stats.totalStores} />
        <StatCard icon={<Star className="w-5 h-5" />} label="Total Ratings" value={stats.totalRatings} />
      </div>

      <div className="flex gap-2 mb-4 border-b border-gray-200">
        {['users', 'stores'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium border-b-2 ${
              tab === t ? 'border-brand-600 text-brand-700' : 'border-transparent text-gray-500'
            }`}
          >
            {t === 'users' ? 'Users' : 'Stores'}
          </button>
        ))}
      </div>

      {tab === 'users' && (
        <div>
          <div className="flex flex-wrap gap-2 items-center justify-between mb-4">
            <div className="flex flex-wrap gap-2">
              <input
                placeholder="Search name/email/address"
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={userFilters.search}
                onChange={(e) => setUserFilters({ ...userFilters, search: e.target.value })}
              />
              <select
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={userFilters.role}
                onChange={(e) => setUserFilters({ ...userFilters, role: e.target.value })}
              >
                <option value="">All Roles</option>
                <option value="ADMIN">Admin</option>
                <option value="NORMAL_USER">Normal User</option>
                <option value="STORE_OWNER">Store Owner</option>
              </select>
            </div>
            <button
              onClick={() => setShowUserModal(true)}
              className="flex items-center gap-1 bg-brand-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-brand-700"
            >
              <Plus className="w-4 h-4" /> Add User
            </button>
          </div>

          <div className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left text-gray-500">
                <tr>
                  {['name', 'email', 'address', 'role'].map((field) => (
                    <th
                      key={field}
                      className="px-4 py-2 cursor-pointer select-none"
                      onClick={() => toggleSort(userFilters, setUserFilters, field)}
                    >
                      {field[0].toUpperCase() + field.slice(1)}
                      {userFilters.sortBy === field ? (userFilters.order === 'asc' ? ' ▲' : ' ▼') : ''}
                    </th>
                  ))}
                  <th className="px-4 py-2">Rating</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-t border-gray-100">
                    <td className="px-4 py-2">{u.name}</td>
                    <td className="px-4 py-2">{u.email}</td>
                    <td className="px-4 py-2 max-w-xs truncate">{u.address}</td>
                    <td className="px-4 py-2">{u.role.replace('_', ' ')}</td>
                    <td className="px-4 py-2">{u.role === 'STORE_OWNER' ? u.rating ?? '—' : '—'}</td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-4 text-center text-gray-400">
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'stores' && (
        <div>
          <div className="flex flex-wrap gap-2 items-center justify-between mb-4">
            <input
              placeholder="Search name/email/address"
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
              value={storeFilters.search}
              onChange={(e) => setStoreFilters({ ...storeFilters, search: e.target.value })}
            />
            <button
              onClick={() => setShowStoreModal(true)}
              className="flex items-center gap-1 bg-brand-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-brand-700"
            >
              <Plus className="w-4 h-4" /> Add Store
            </button>
          </div>

          <div className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left text-gray-500">
                <tr>
                  {['name', 'email', 'address'].map((field) => (
                    <th
                      key={field}
                      className="px-4 py-2 cursor-pointer select-none"
                      onClick={() => toggleSort(storeFilters, setStoreFilters, field)}
                    >
                      {field[0].toUpperCase() + field.slice(1)}
                      {storeFilters.sortBy === field ? (storeFilters.order === 'asc' ? ' ▲' : ' ▼') : ''}
                    </th>
                  ))}
                  <th className="px-4 py-2">Owner</th>
                  <th className="px-4 py-2">Rating</th>
                </tr>
              </thead>
              <tbody>
                {stores.map((s) => (
                  <tr key={s.id} className="border-t border-gray-100">
                    <td className="px-4 py-2">{s.name}</td>
                    <td className="px-4 py-2">{s.email}</td>
                    <td className="px-4 py-2 max-w-xs truncate">{s.address}</td>
                    <td className="px-4 py-2">{s.ownerName}</td>
                    <td className="px-4 py-2">{s.rating ?? 'No ratings yet'}</td>
                  </tr>
                ))}
                {stores.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-4 text-center text-gray-400">
                      No stores found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showUserModal && (
        <Modal title="Add User" onClose={() => setShowUserModal(false)}>
          {formError && <div className="mb-3 text-sm text-red-600 bg-red-50 p-2 rounded">{formError}</div>}
          <form onSubmit={submitUser} className="space-y-3">
            <Field label="Name (20-60 chars)">
              <input
                required
                className="input"
                value={userForm.name}
                onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
              />
            </Field>
            <Field label="Email">
              <input
                type="email"
                required
                className="input"
                value={userForm.email}
                onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
              />
            </Field>
            <Field label="Address">
              <textarea
                required
                className="input"
                value={userForm.address}
                onChange={(e) => setUserForm({ ...userForm, address: e.target.value })}
              />
            </Field>
            <Field label="Password">
              <input
                type="password"
                required
                className="input"
                value={userForm.password}
                onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
              />
            </Field>
            <Field label="Role">
              <select
                className="input"
                value={userForm.role}
                onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
              >
                <option value="NORMAL_USER">Normal User</option>
                <option value="ADMIN">Admin</option>
              </select>
            </Field>
            <button type="submit" className="w-full bg-brand-600 text-white rounded-lg py-2 text-sm hover:bg-brand-700">
              Create User
            </button>
          </form>
        </Modal>
      )}

      {showStoreModal && (
        <Modal title="Add Store" onClose={() => setShowStoreModal(false)}>
          {formError && <div className="mb-3 text-sm text-red-600 bg-red-50 p-2 rounded">{formError}</div>}
          <form onSubmit={submitStore} className="space-y-3">
            <Field label="Store Name">
              <input
                required
                className="input"
                value={storeForm.name}
                onChange={(e) => setStoreForm({ ...storeForm, name: e.target.value })}
              />
            </Field>
            <Field label="Store Email">
              <input
                type="email"
                required
                className="input"
                value={storeForm.email}
                onChange={(e) => setStoreForm({ ...storeForm, email: e.target.value })}
              />
            </Field>
            <Field label="Store Address">
              <textarea
                required
                className="input"
                value={storeForm.address}
                onChange={(e) => setStoreForm({ ...storeForm, address: e.target.value })}
              />
            </Field>
            <p className="text-xs text-gray-400 pt-1">New owner account details:</p>
            <Field label="Owner Name">
              <input
                required
                className="input"
                value={storeForm.ownerName}
                onChange={(e) => setStoreForm({ ...storeForm, ownerName: e.target.value })}
              />
            </Field>
            <Field label="Owner Email">
              <input
                type="email"
                required
                className="input"
                value={storeForm.ownerEmail}
                onChange={(e) => setStoreForm({ ...storeForm, ownerEmail: e.target.value })}
              />
            </Field>
            <Field label="Owner Password">
              <input
                type="password"
                required
                className="input"
                value={storeForm.ownerPassword}
                onChange={(e) => setStoreForm({ ...storeForm, ownerPassword: e.target.value })}
              />
            </Field>
            <button type="submit" className="w-full bg-brand-600 text-white rounded-lg py-2 text-sm hover:bg-brand-700">
              Create Store
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
};

const StatCard = ({ icon, label, value }) => (
  <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm flex items-center gap-4">
    <div className="bg-brand-50 text-brand-600 p-3 rounded-lg">{icon}</div>
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-2xl font-semibold">{value}</p>
    </div>
  </div>
);

const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
    <div className="bg-white rounded-xl shadow-lg max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">{title}</h2>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
          <X className="w-5 h-5" />
        </button>
      </div>
      {children}
    </div>
  </div>
);

const Field = ({ label, children }) => (
  <div>
    <label className="block text-sm font-medium mb-1">{label}</label>
    {children}
  </div>
);

export default AdminDashboard;
