import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Loader, Search } from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth';
import api from '../../../utils/api';
import { toast } from 'react-toastify';

export default function GangsSection() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [gangs, setGangs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchGangs();
  }, [currentPage]);

  const fetchGangs = async () => {
    try {
      setLoading(true);
      const response = await api.get('/gangs', {
        params: { page: currentPage, limit: 12 }
      });
      setGangs(response.data.gangs);
      setTotalPages(response.data.pages);
    } catch (error) {
      toast.error('Failed to fetch gangs');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filteredGangs = gangs.filter(gang =>
    gang.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Loader className="animate-spin text-soul-bright" size={40} />
      </div>
    );
  }

  return (
    <div className="py-12">
      {/* Header */}
      <div className="max-w-7xl mx-auto px-4 mb-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
          <div>
            <h2 className="text-4xl font-bold text-soul-text-primary mb-2">Gangs</h2>
            <p className="text-soul-text-secondary">Join or create a gang and build your empire</p>
          </div>
          {user?.role !== 'member' && (
            <button
              onClick={() => navigate('/create-gang')}
              className="flex items-center gap-2 px-6 py-3 bg-soul-btn hover:bg-soul-btn-hover text-white rounded-lg transition"
            >
              <Plus size={20} />
              Create Gang
            </button>
          )}
        </div>

        {/* Search Bar */}
        <div className="relative mb-8">
          <Search className="absolute left-4 top-3 text-soul-bright" size={20} />
          <input
            type="text"
            placeholder="Search gangs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-2 bg-soul-darker border border-soul-mid rounded-lg text-soul-text-primary placeholder-soul-text-secondary focus:outline-none focus:border-soul-bright transition"
          />
        </div>
      </div>

      {/* Gangs Grid */}
      <div className="max-w-7xl mx-auto px-4 mb-12">
        {filteredGangs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredGangs.map((gang) => (
              <div
                key={gang._id}
                onClick={() => navigate(`/gang/${gang._id}`)}
                className="group cursor-pointer p-6 bg-soul-mid hover:bg-soul-dark border border-soul-bright border-opacity-50 hover:border-opacity-100 rounded-xl transition-all duration-300 transform hover:scale-105 hover:-translate-y-2 hover:shadow-lg hover:shadow-soul-bright/50"
              >
                {/* Logo */}
                <div className="mb-4 h-32 bg-soul-darker rounded-lg flex items-center justify-center overflow-hidden border border-soul-mid">
                  <img
                    src={gang.logoUrl}
                    alt={gang.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/128?text=Gang';
                    }}
                  />
                </div>

                {/* Gang Name */}
                <h3 className="text-xl font-bold text-soul-text-primary group-hover:text-soul-bright transition mb-2 truncate">
                  {gang.name}
                </h3>

                {/* Member Count */}
                <p className="text-soul-text-secondary text-sm mb-3">
                  {gang.members.length} / 20 Members
                </p>

                {/* Leader */}
                <div className="pt-3 border-t border-soul-mid">
                  <p className="text-xs text-soul-text-secondary">Leader</p>
                  <p className="text-sm text-soul-bright font-semibold truncate">{gang.leader.username}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-2xl text-soul-text-secondary">
              {searchTerm ? 'No gangs found matching your search' : 'No gangs available'}
            </p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && filteredGangs.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 flex justify-center gap-4 flex-wrap">
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-4 py-2 bg-soul-mid disabled:opacity-50 disabled:cursor-not-allowed hover:bg-soul-bright text-soul-text-primary rounded-lg transition"
          >
            Previous
          </button>
          <div className="px-4 py-2 bg-soul-mid text-soul-text-primary rounded-lg">
            {currentPage} / {totalPages}
          </div>
          <button
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="px-4 py-2 bg-soul-mid disabled:opacity-50 disabled:cursor-not-allowed hover:bg-soul-bright text-soul-text-primary rounded-lg transition"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
