import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader, Heart } from 'lucide-react';
import api from '../../../utils/api';
import { toast } from 'react-toastify';

export default function EMSSection() {
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const response = await api.get('/departments');
      const emsDepts = response.data.departments.filter(d => d.type === 'ems');
      setDepartments(emsDepts);
    } catch (error) {
      toast.error('Failed to fetch departments');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader className="animate-spin text-soul-bright" size={40} />
      </div>
    );
  }

  return (
    <div className="py-12">
      <h2 className="text-4xl font-bold text-soul-text-primary mb-12 max-w-7xl mx-auto px-4">
        🚑 Emergency Medical Services
      </h2>

      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-8">
        {departments.length > 0 ? (
          departments.map((dept) => (
            <div
              key={dept._id}
              onClick={() => navigate(`/department/${dept._id}`)}
              className="group cursor-pointer p-6 bg-soul-mid hover:bg-soul-dark border border-green-500 border-opacity-50 hover:border-opacity-100 rounded-xl transition-all duration-300 transform hover:scale-105 hover:-translate-y-2 hover:shadow-lg hover:shadow-green-500/50"
            >
              {/* Icon */}
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-green-500 bg-opacity-20 rounded-lg group-hover:bg-opacity-40 transition">
                  <Heart size={32} className="text-green-500" />
                </div>
                <h3 className="text-2xl font-bold text-soul-text-primary group-hover:text-soul-bright transition">
                  {dept.name}
                </h3>
              </div>

              {/* Description */}
              <p className="text-soul-text-secondary mb-4">{dept.description || 'Emergency Medical Services'}</p>

              {/* Stats */}
              <div className="flex justify-between text-sm pt-4 border-t border-soul-mid">
                <span className="text-green-400">{dept.ranks.length} Ranks</span>
                <span className="text-green-300">{dept.members.length} Members</span>
              </div>
            </div>
          ))
          ) : (
          <p className="text-soul-text-secondary col-span-full text-center py-8">No EMS departments available</p>
        )}
      </div>
    </div>
  );
}