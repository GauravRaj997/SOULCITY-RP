import React, { useEffect, useState } from 'react';
import { BarChart3, Users, Zap, Loader, Check, X, Trash2 } from 'lucide-react';
import api from '../utils/api';
import { toast } from 'react-toastify';
import { useAuth } from '../hooks/useAuth';
import ProtectedRoute from '../components/ProtectedRoute';

export default function AdminPanel() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [pendingGangs, setPendingGangs] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [pageUsers, setPageUsers] = useState(1);
  const [totalPagesUsers, setTotalPagesUsers] = useState(1);

  useEffect(() => {
    if (activeTab === 'dashboard') fetchStats();
    if (activeTab === 'gangs') fetchPendingGangs();
    if (activeTab === 'users') fetchUsers();
  }, [activeTab, pageUsers]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/dashboard/stats');
      setStats(response.data);
    } catch (error) {
      toast.error('Failed to fetch statistics');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPendingGangs = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/gangs/pending');
      setPendingGangs(response.data.gangs);
    } catch (error) {
      toast.error('Failed to fetch pending gangs');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/admin/users?page=${pageUsers}`);
      setUsers(response.data.users);
      setTotalPagesUsers(response.data.pages);
    } catch (error) {
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveGang = async (gangId) => {
    try {
      await api.post(`/admin/gangs/${gangId}/approve`);
      toast.success('Gang approved!');
      fetchPendingGangs();
      fetchStats();
    } catch (error) {
      toast.error('Failed to approve gang');
    }
  };

  const handleRejectGang = async (gangId) => {
    try {
      await api.post(`/admin/gangs/${gangId}/reject`, { reason: 'Admin decision' });
      toast.success('Gang rejected!');
      fetchPendingGangs();
      fetchStats();
    } catch (error) {
      toast.error('Failed to reject gang');
    }
  };

  const handleChangeUserRole = async (userId, newRole) => {
    try {
      await api.put(`/admin/users/${userId}/role`, { role: newRole });
      toast.success('User role updated!');
      fetchUsers();
    } catch (error) {
      toast.error('Failed to update user role');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;

    try {
      await api.delete(`/admin/users/${userId}`);
      toast.success('User deleted!');
      fetchUsers();
    } catch (error) {
      toast.error('Failed to delete user');
    }
  };

  return (
    <ProtectedRoute requiredRole="admin">
      <div className="min-h-screen bg-gradient-to-b from-soul-dark to-soul-mid py-12">
        <div className="max-w-7xl mx-auto px-4">
          {/* Header */}
          <div className="mb-12">
            <h1 className="text-5xl font-bold text-soul-text-primary mb-2">Admin Dashboard</h1>
            <p className="text-soul-text-secondary">Manage gangs, users, and departments</p>
          </div>

          {/* Tabs */}
          <div className="flex gap-4 mb-8 border-b border-soul-mid pb-4 overflow-x-auto">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-6 py-2 font-semibold rounded-lg whitespace-nowrap transition ${
                activeTab === 'dashboard'
                  ? 'bg-soul-bright text-soul-dark'
                  : 'text-soul-text-secondary hover:text-soul-bright'
              }`}
            >
              📊 Dashboard
            </button>
            <button
              onClick={() => setActiveTab('gangs')}
              className={`px-6 py-2 font-semibold rounded-lg whitespace-nowrap transition ${
                activeTab === 'gangs'
                  ? 'bg-soul-bright text-soul-dark'
                  : 'text-soul-text-secondary hover:text-soul-bright'
              }`}
            >
              🔴 Pending Gangs
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`px-6 py-2 font-semibold rounded-lg whitespace-nowrap transition ${
                activeTab === 'users'
                  ? 'bg-soul-bright text-soul-dark'
                  : 'text-soul-text-secondary hover:text-soul-bright'
              }`}
            >
              👥 Users
            </button>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-12">
              <Loader className="animate-spin text-soul-bright" size={40} />
            </div>
          ) : (
            <>
              {/* Dashboard Tab */}
              {activeTab === 'dashboard' && stats && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <StatCard
                    icon={Users}
                    title="Total Users"
                    value={stats.totalUsers}
                    color="text-blue-500"
                  />
                  <StatCard
                    icon={BarChart3}
                    title="Total Gangs"
                    value={stats.totalGangs}
                    color="text-red-500"
                  />
                  <StatCard
                    icon={Check}
                    title="Approved Gangs"
                    value={stats.approvedGangs}
                    color="text-green-500"
                  />
                  <StatCard
                    icon={Zap}
                    title="Pending Gangs"
                    value={stats.pendingGangs}
                    color="text-yellow-500"
                  />
                  <StatCard
                    icon={BarChart3}
                    title="Departments"
                    value={stats.totalDepartments}
                    color="text-purple-500"
                  />
                  <StatCard
                    icon={BarChart3}
                    title="Ranks"
                    value={stats.totalRanks}
                    color="text-pink-500"
                  />
                </div>
              )}

              {/* Pending Gangs Tab */}
              {activeTab === 'gangs' && (
                <div className="space-y-4">
                  {pendingGangs.length > 0 ? (
                    pendingGangs.map((gang) => (
                      <div
                        key={gang._id}
                        className="p-6 bg-soul-mid rounded-xl border border-soul-bright border-opacity-50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                      >
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-soul-text-primary">{gang.name}</h3>
                          <p className="text-soul-text-secondary text-sm">
                            Leader: {gang.leader.username}
                          </p>
                          <p className="text-soul-text-secondary text-sm">
                            Members: {gang.members.length}/20
                          </p>
                        </div>
                        <div className="flex gap-3 w-full md:w-auto">
                          <button
                            onClick={() => handleApproveGang(gang._id)}
                            className="flex items-center justify-center gap-2 flex-1 md:flex-none px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition"
                          >
                            <Check size={18} />
                            Approve
                          </button>
                          <button
                            onClick={() => handleRejectGang(gang._id)}
                            className="flex items-center justify-center gap-2 flex-1 md:flex-none px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition"
                          >
                            <X size={18} />
                            Reject
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-soul-text-secondary text-center py-8">
                      No pending gangs
                    </p>
                  )}
                </div>
              )}

              {/* Users Tab */}
              {activeTab === 'users' && (
                <>
                  <div className="space-y-3 mb-8">
                    {users.length > 0 ? (
                      users.map((u) => (
                        <div
                          key={u._id}
                          className="p-4 bg-soul-mid rounded-lg border border-soul-mid hover:border-soul-bright transition flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                        >
                          <div className="flex-1">
                            <p className="font-semibold text-soul-text-primary">{u.username}</p>
                            <p className="text-sm text-soul-text-secondary">{u.email}</p>
                          </div>
                          <div className="flex items-center gap-3 w-full md:w-auto">
                            <select
                              value={u.role}
                              onChange={(e) => handleChangeUserRole(u._id, e.target.value)}
                              className="px-3 py-1 bg-soul-dark border border-soul-mid rounded text-soul-text-primary cursor-pointer text-sm"
                            >
                              <option value="member">Member</option>
                              <option value="leader">Leader</option>
                              <option value="admin">Admin</option>
                            </select>
                            <button
                              onClick={() => handleDeleteUser(u._id)}
                              className="p-2 text-red-500 hover:bg-red-500 hover:bg-opacity-20 rounded transition"
                              title="Delete user"
                            >
                              <Trash2 size={20} />
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-soul-text-secondary text-center py-8">No users found</p>
                    )}
                  </div>

                  {/* Pagination */}
                  {totalPagesUsers > 1 && (
                    <div className="flex justify-center gap-4 flex-wrap">
                      <button
                        onClick={() => setPageUsers(p => Math.max(1, p - 1))}
                        disabled={pageUsers === 1}
                        className="px-4 py-2 bg-soul-mid disabled:opacity-50 hover:bg-soul-bright text-soul-text-primary rounded-lg transition"
                      >
                        Previous
                      </button>
                      <div className="px-4 py-2 bg-soul-mid text-soul-text-primary rounded-lg">
                        {pageUsers} / {totalPagesUsers}
                      </div>
                      <button
                        onClick={() => setPageUsers(p => Math.min(totalPagesUsers, p + 1))}
                        disabled={pageUsers === totalPagesUsers}
                        className="px-4 py-2 bg-soul-mid disabled:opacity-50 hover:bg-soul-bright text-soul-text-primary rounded-lg transition"
                      >
                        Next
                      </button>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}

// StatCard Component
function StatCard({ icon: Icon, title, value, color }) {
  return (
    <div className="p-6 bg-soul-mid rounded-xl border border-soul-bright border-opacity-50 hover:border-opacity-100 transition">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-soul-text-secondary text-sm mb-2">{title}</p>
          <p className="text-4xl font-bold text-soul-text-primary">{value}</p>
        </div>
        <Icon className={`${color} opacity-30`} size={40} />
      </div>
    </div>
  );
}