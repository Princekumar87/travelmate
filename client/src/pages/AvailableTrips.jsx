import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, PlusCircle } from 'lucide-react';
import api from '../services/api';
import { useSocket } from '../context/SocketContext';
import TripCard from '../components/TripCard';
import { CardSkeleton } from '../components/Skeletons';

export default function AvailableTrips() {
  const { socket } = useSocket();
  const [trips, setTrips] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [filters, setFilters] = useState({
    search: '',
    destination: '',
    startDate: '',
    maxBudget: '',
    availableOnly: false,
  });
  const [loading, setLoading] = useState(true);

  const loadTrips = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.search.trim()) params.append('search', filters.search.trim());
      if (filters.destination) params.append('destination', filters.destination);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.maxBudget) params.append('maxBudget', filters.maxBudget);
      if (filters.availableOnly) params.append('availableOnly', 'true');

      const { data } = await api.get(`/trips?${params.toString()}`);
      setTrips(data.trips || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api.get('/destinations?limit=50').then((res) => setDestinations(res.data.destinations || []));
  }, []);

  useEffect(() => {
    loadTrips();
  }, [filters]);

  useEffect(() => {
    if (!socket) return;

    const handleNewTrip = (newTrip) => {
      setTrips((prev) => [newTrip, ...prev]);
    };

    const handleUpdateTrip = (updated) => {
      if (updated.deleted) {
        setTrips((prev) => prev.filter((t) => t._id !== updated._id));
      } else {
        setTrips((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
      }
    };

    socket.on('trip:new', handleNewTrip);
    socket.on('trip:update', handleUpdateTrip);
    return () => {
      socket.off('trip:new', handleNewTrip);
      socket.off('trip:update', handleUpdateTrip);
    };
  }, [socket]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display font-bold text-3xl text-navy">Available Group Trips</h1>
          <p className="text-sm text-slate-600 mt-1">
            Live trip directory — seat counts and new departures update automatically without refreshing.
          </p>
        </div>
        <Link
          to="/trips/create"
          className="inline-flex items-center gap-2 bg-teal hover:bg-teal-dark text-white text-sm font-bold px-4 py-2.5 rounded-xl"
        >
          <PlusCircle className="w-4 h-4" /> Create Trip
        </Link>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search trips..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            className="w-full pl-10 pr-3 py-2 text-sm border border-slate-200 rounded-xl"
          />
        </div>

        <select
          value={filters.destination}
          onChange={(e) => setFilters({ ...filters, destination: e.target.value })}
          className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
        >
          <option value="">All Destinations</option>
          {destinations.map((d) => (
            <option key={d._id} value={d._id}>
              {d.name}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={filters.startDate}
          onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
          className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
        />

        <input
          type="number"
          placeholder="Max Budget ($)"
          value={filters.maxBudget}
          onChange={(e) => setFilters({ ...filters, maxBudget: e.target.value })}
          className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
        />

        <label className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-navy bg-sand rounded-xl cursor-pointer">
          <input
            type="checkbox"
            checked={filters.availableOnly}
            onChange={(e) => setFilters({ ...filters, availableOnly: e.target.checked })}
            className="rounded text-teal"
          />
          Open Spots Only
        </label>
      </div>

      {loading ? (
        <CardSkeleton count={6} />
      ) : trips.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <p className="font-bold text-navy text-lg">No trips match your filters</p>
          <p className="text-sm text-slate-500 mt-1">Adjust your date/budget filters or publish your own trip.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trips.map((trip) => (
            <TripCard key={trip._id} trip={trip} />
          ))}
        </div>
      )}
    </div>
  );
}
