import { useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Users, CheckCircle2, AlertTriangle, BarChart3 } from 'lucide-react';

export default function Team() {
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeamStats();
  }, []);

  const fetchTeamStats = async () => {
    try {
      const res = await api.get('/teams/stats');
      setStats(res.data);
    } catch (error) {
      toast.error('Failed to load team data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Team</h1>
        <p className="text-gray-500 mt-1">Team members across all your projects</p>
      </div>

      {stats.length === 0 ? (
        <div className="card text-center py-16">
          <Users size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No team members yet</h3>
          <p className="text-gray-500">Add members to your projects to see team stats.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {stats.map(({ user, taskCount, completedCount, overdueCount }) => (
            <div key={user._id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-lg">
                  {user.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{user.name}</h3>
                  <p className="text-sm text-gray-500">{user.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="text-center p-2 bg-blue-50 rounded-lg">
                  <BarChart3 size={16} className="mx-auto text-blue-600 mb-1" />
                  <p className="text-lg font-bold text-blue-700">{taskCount}</p>
                  <p className="text-[10px] text-blue-600">Tasks</p>
                </div>
                <div className="text-center p-2 bg-green-50 rounded-lg">
                  <CheckCircle2 size={16} className="mx-auto text-green-600 mb-1" />
                  <p className="text-lg font-bold text-green-700">{completedCount}</p>
                  <p className="text-[10px] text-green-600">Done</p>
                </div>
                <div className="text-center p-2 bg-red-50 rounded-lg">
                  <AlertTriangle size={16} className="mx-auto text-red-600 mb-1" />
                  <p className="text-lg font-bold text-red-700">{overdueCount}</p>
                  <p className="text-[10px] text-red-600">Overdue</p>
                </div>
              </div>
              {taskCount > 0 && (
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                    <span>Completion Rate</span>
                    <span className="font-medium">{Math.round((completedCount / taskCount) * 100)}%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div
                      className="bg-green-500 rounded-full h-2 transition-all"
                      style={{ width: `${(completedCount / taskCount) * 100}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
