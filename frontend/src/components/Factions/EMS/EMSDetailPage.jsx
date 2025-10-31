import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader, ChevronDown, ChevronUp, Youtube } from 'lucide-react';
import api from '../../../utils/api';
import { toast } from 'react-toastify';

export default function EMSDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [department, setDepartment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedRank, setExpandedRank] = useState(null);

  useEffect(() => {
    fetchDepartmentDetails();
  }, [id]);

  const fetchDepartmentDetails = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/departments/${id}`);
      setDepartment(response.data);
    } catch (error) {
      toast.error('Failed to load department details');
      navigate('/factions');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader className="animate-spin text-soul-bright" size={40} />
      </div>
    );
  }

  if (!department) return null;

  const sortedRanks = [...(department.ranks || [])].sort((a, b) => a.level - b.level);
  const expandedRankData = sortedRanks.find(r => r._id === expandedRank);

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

        {/* Header */}
        <div className="mb-12">
          <h1 className="text-5xl font-bold text-soul-text-primary mb-4">{department.name}</h1>
          <p className="text-xl text-soul-text-secondary">{department.description || 'Emergency Medical Services'}</p>
        </div>

        {/* Two Column Layout: Ranks | Members */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Ranks */}
          <div className="lg:col-span-1">
            <div className="bg-soul-mid rounded-xl p-6 border border-soul-bright border-opacity-50 sticky top-20">
              <h2 className="text-2xl font-bold text-soul-text-primary mb-4">Ranks ({sortedRanks.length})</h2>
              <div className="space-y-2">
                {sortedRanks.length > 0 ? (
                  sortedRanks.map((rank) => (
                    <button
                      key={rank._id}
                      onClick={() => setExpandedRank(expandedRank === rank._id ? null : rank._id)}
                      className="w-full flex items-center justify-between p-3 bg-soul-dark hover:bg-soul-darker border border-soul-mid hover:border-soul-bright rounded-lg transition"
                    >
                      <div className="text-left">
                        <span className="font-semibold text-soul-text-primary">{rank.name}</span>
                        <p className="text-xs text-soul-text-secondary">Level {rank.level}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-soul-text-secondary">{rank.members?.length || 0}</span>
                        {expandedRank === rank._id ? (
                          <ChevronUp size={18} className="text-soul-bright" />
                        ) : (
                          <ChevronDown size={18} className="text-soul-text-secondary" />
                        )}
                      </div>
                    </button>
                  ))
                ) : (
                  <p className="text-soul-text-secondary text-sm text-center py-4">No ranks available</p>
                )}
              </div>
            </div>
          </div>

          {/* Right: Members */}
          <div className="lg:col-span-2">
            {expandedRankData ? (
              <div className="bg-soul-mid rounded-xl p-6 border border-soul-bright border-opacity-50">
                <h2 className="text-2xl font-bold text-soul-text-primary mb-4">
                  {expandedRankData.name} Members ({expandedRankData.members?.length || 0})
                </h2>
                <div className="space-y-3">
                  {expandedRankData.members && expandedRankData.members.length > 0 ? (
                    expandedRankData.members.map((member) => (
                      <div
                        key={member._id}
                        className="p-4 bg-soul-dark rounded-lg hover:border-l-4 border-l-4 border-l-soul-bright transition"
                      >
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-soul-text-primary truncate">{member.username}</p>
                            {member.youtubeLink && (
                              <a
                                href={member.youtubeLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-soul-bright hover:text-soul-light flex items-center gap-1 w-fit"
                              >
                                <Youtube size={14} />
                                YouTube
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-soul-text-secondary text-center py-8">No members in this rank</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-soul-mid rounded-xl p-8 border border-soul-mid border-opacity-50 text-center min-h-[300px] flex items-center justify-center">
                <p className="text-soul-text-secondary">Select a rank to view members</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}