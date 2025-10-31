import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Users, Loader, Plus, Trash2, Youtube, Copy } from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth';
import api from '../../../utils/api';
import { toast } from 'react-toastify';

export default function GangDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [gang, setGang] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAddMember, setShowAddMember] = useState(false);
  const [selectedUsername, setSelectedUsername] = useState('');
  const [addMemberLoading, setAddMemberLoading] = useState(false);

  useEffect(() => {
    fetchGangDetails();
  }, [id]);

  const fetchGangDetails = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/gangs/${id}`);
      setGang(response.data);
    } catch (error) {
      toast.error('Failed to load gang details');
      navigate('/factions');
    } finally {
      setLoading(false);
    }
  };

  const handleAddMember = async () => {
    if (!selectedUsername.trim()) {
      toast.error('Please enter a username');
      return;
    }

    try {
      setAddMemberLoading(true);
      await api.post(`/gangs/${id}/members/add`, {
        gangId: id,
        userId: selectedUsername
      });
      toast.success('Member added successfully');
      setShowAddMember(false);
      setSelectedUsername('');
      fetchGangDetails();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add member');
    } finally {
      setAddMemberLoading(false);
    }
  };

  const handleRemoveMember = async (memberId) => {
    if (!window.confirm('Remove this member from the gang?')) return;

    try {
      await api.post(`/gangs/${id}/members/remove`, {
        gangId: id,
        userId: memberId
      });
      toast.success('Member removed');
      fetchGangDetails();
    } catch (error) {
      toast.error('Failed to remove member');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader className="animate-spin text-soul-bright" size={40} />
      </div>
    );
  }

  if (!gang) return null;

  const isLeader = user?._id === gang.leader._id || user?.role === 'admin';

  return (
    <div className="min-h-screen bg-gradient-to-b from-soul-dark to-soul-mid py-12">
      <div className="max-w-6xl mx-auto px-4">
        {/* Back Button */}
        <button
          onClick={() => navigate('/factions')}
          className="flex items-center gap-2 text-soul-bright hover:text-soul-light transition mb-8"
        >
          <ArrowLeft size={20} />
          Back to Factions
        </button>

        {/* Gang Header */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {/* Logo */}
          <div className="md:col-span-1">
            <div className="w-full aspect-square bg-soul-mid rounded-xl overflow-hidden border-2 border-soul-bright">
              <img
                src={gang.logoUrl}
                alt={gang.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/300?text=Gang+Logo';
                }}
              />
            </div>
          </div>

          {/* Info */}
          <div className="md:col-span-2">
            <h1 className="text-5xl font-bold text-soul-text-primary mb-4">{gang.name}</h1>
            <p className="text-soul-text-secondary text-lg mb-6">{gang.description || 'No description provided'}</p>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="p-4 bg-soul-darker rounded-lg border border-soul-mid">
                <p className="text-soul-text-secondary text-sm">Members</p>
                <p className="text-3xl font-bold text-soul-bright">{gang.members.length} / 20</p>
              </div>
              <div className="p-4 bg-soul-darker rounded-lg border border-soul-mid">
                <p className="text-soul-text-secondary text-sm">Leader</p>
                <p className="text-xl font-semibold text-soul-light">{gang.leader.username}</p>
              </div>
            </div>

            {isLeader && gang.members.length < 20 && (
              <button
                onClick={() => setShowAddMember(true)}
                className="flex items-center gap-2 px-6 py-3 bg-soul-btn hover:bg-soul-btn-hover text-white rounded-lg transition"
              >
                <Plus size={20} />
                Add Member
              </button>
            )}
          </div>
        </div>

        {/* Members List */}
        <div className="bg-soul-mid rounded-xl p-8 border border-soul-bright border-opacity-50">
          <h2 className="text-2xl font-bold text-soul-text-primary mb-6 flex items-center gap-2">
            <Users size={24} />
            Gang Members ({gang.members.length})
          </h2>

          <div className="space-y-4">
            {gang.members && gang.members.length > 0 ? (
              gang.members.map((member) => (
                <div
                  key={member._id}
                  className="flex items-center justify-between p-4 bg-soul-dark rounded-lg hover:border-l-4 border-l-4 border-l-soul-bright transition"
                >
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="w-12 h-12 bg-soul-darker rounded-lg flex items-center justify-center flex-shrink-0">
                      {member.avatarUrl ? (
                        <img src={member.avatarUrl} alt={member.username} className="w-full h-full rounded-lg object-cover" />
                      ) : (
                        <span className="text-soul-bright font-bold">{member.username[0].toUpperCase()}</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-soul-text-primary truncate">{member.username}</p>
                      {member.youtubeLink && (
                        <a
                          href={member.youtubeLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-soul-bright hover:text-soul-light flex items-center gap-1"
                        >
                          <Youtube size={14} />
                          YouTube
                        </a>
                      )}
                    </div>
                  </div>

                  {isLeader && (
                    <button
                      onClick={() => handleRemoveMember(member._id)}
                      className="p-2 ml-2 text-red-500 hover:bg-red-500 hover:bg-opacity-20 rounded-lg transition flex-shrink-0"
                      title="Remove member"
                    >
                      <Trash2 size={20} />
                    </button>
                  )}
                </div>
              ))
            ) : (
              <p className="text-soul-text-secondary text-center py-8">No members yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Add Member Modal */}
      {showAddMember && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-soul-dark rounded-xl max-w-md w-full p-6 border border-soul-bright glass-effect animate-slide-down">
            <h3 className="text-2xl font-bold text-soul-text-primary mb-4">Add Member</h3>
            <p className="text-soul-text-secondary text-sm mb-4">Enter the username of the member to add</p>
            <input
              type="text"
              value={selectedUsername}
              onChange={(e) => setSelectedUsername(e.target.value)}
              placeholder="Enter username"
              className="w-full px-4 py-2 bg-soul-darker border border-soul-mid rounded-lg text-soul-text-primary placeholder-soul-text-secondary focus:outline-none focus:border-soul-bright mb-4 transition"
            />
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowAddMember(false);
                  setSelectedUsername('');
                }}
                className="flex-1 px-4 py-2 border border-soul-mid text-soul-text-secondary rounded-lg hover:bg-soul-mid transition"
              >
                Cancel
              </button>
              <button
                onClick={handleAddMember}
                disabled={addMemberLoading}
                className="flex-1 px-4 py-2 bg-soul-btn hover:bg-soul-btn-hover disabled:bg-gray-600 text-white rounded-lg transition flex items-center justify-center gap-2"
              >
                {addMemberLoading && <Loader size={18} className="animate-spin" />}
                Add
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}