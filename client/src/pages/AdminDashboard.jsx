import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [newDest, setNewDest] = useState({
    name: '',
    country: '',
    category: 'Mountains',
    estimatedBudget: 500,
    bestTimeToVisit: 'October to April',
    description: '',
    imageUrl: '',
    attractions: '',
  });

  useEffect(() => {
    api.get('/admin/stats').then((res) => setStats(res.data.stats));
  }, []);

  const handleAddDestination = async (e) => {
    e.preventDefault();
    try {
      await api.post('/destinations', {
        name: newDest.name,
        country: newDest.country,
        category: newDest.category,
        estimatedBudget: Number(newDest.estimatedBudget),
        bestTimeToVisit: newDest.bestTimeToVisit,
        description: newDest.description,
        images: [newDest.imageUrl],
        popularAttractions: newDest.attractions
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      toast.success('New destination published!');
      setNewDest({
        name: '',
        country: '',
        category: 'Mountains',
        estimatedBudget: 500,
        bestTimeToVisit: 'October to April',
        description: '',
        imageUrl: '',
        attractions: '',
      });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add destination');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <h1 className="font-display font-bold text-3xl text-navy">Admin Platform Overview</h1>

      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { label: 'Total Travellers', value: stats.usersCount },
            { label: 'Destinations', value: stats.destinationsCount },
            { label: 'Active Trips', value: stats.tripsCount },
            { label: 'Confirmed Bookings', value: stats.confirmedBookingsCount },
            { label: 'Gross Booking Volume', value: `$${stats.totalRevenue}` },
          ].map((card) => (
            <div key={card.label} className="bg-white p-5 rounded-2xl border border-slate-200">
              <p className="text-xs text-slate-500">{card.label}</p>
              <p className="font-display font-extrabold text-2xl text-navy mt-1">{card.value}</p>
            </div>
          ))}
        </div>
      )}

      <div className="bg-white rounded-3xl border border-slate-200 p-8 max-w-2xl">
        <h2 className="font-display font-bold text-xl text-navy mb-5">Publish New Destination</h2>
        <form onSubmit={handleAddDestination} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder="Destination Name"
              value={newDest.name}
              onChange={(e) => setNewDest({ ...newDest, name: e.target.value })}
              className="px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
            />
            <input
              type="text"
              required
              placeholder="Country"
              value={newDest.country}
              onChange={(e) => setNewDest({ ...newDest, country: e.target.value })}
              className="px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <select
              value={newDest.category}
              onChange={(e) => setNewDest({ ...newDest, category: e.target.value })}
              className="px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white"
            >
              {['Mountains', 'Beaches', 'Heritage', 'Adventure', 'City', 'Nature', 'Island', 'Culture'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input
              type="number"
              required
              placeholder="Budget ($)"
              value={newDest.estimatedBudget}
              onChange={(e) => setNewDest({ ...newDest, estimatedBudget: e.target.value })}
              className="px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
            />
            <input
              type="text"
              required
              placeholder="Best Season"
              value={newDest.bestTimeToVisit}
              onChange={(e) => setNewDest({ ...newDest, bestTimeToVisit: e.target.value })}
              className="px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <input
            type="url"
            required
            placeholder="Cover Image URL (https://...)"
            value={newDest.imageUrl}
            onChange={(e) => setNewDest({ ...newDest, imageUrl: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
          />

          <input
            type="text"
            placeholder="Popular Attractions (comma separated)"
            value={newDest.attractions}
            onChange={(e) => setNewDest({ ...newDest, attractions: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
          />

          <textarea
            required
            rows={3}
            placeholder="Destination description..."
            value={newDest.description}
            onChange={(e) => setNewDest({ ...newDest, description: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
          />

          <button type="submit" className="bg-navy text-white font-bold text-sm px-6 py-3 rounded-xl">
            Add Destination
          </button>
        </form>
      </div>
    </div>
  );
}
