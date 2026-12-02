import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { MessageSquare, Edit, Trash2, UserMinus } from 'lucide-react';
import api from '../services/api';

export default function MyTrips() {
  const [createdTrips, setCreatedTrips] = useState([]);
  const [joinedTrips, setJoinedTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadMyTrips = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/auth/profile');
      setCreatedTrips(data.createdTrips || []);
      setJoinedTrips(data.joinedTrips || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMyTrips();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this trip?')) return;
    await api.delete(`/trips/${id}`);
    toast.success('Trip deleted');
    loadMyTrips();
  };

  const handleLeave = async (id) => {
    await api.post(`/trips/${id}/leave`);
    toast.success('Left trip');
    loadMyTrips();
  };

  if (loading) {
    return <div className="py-16 text-center text-sm text-slate-500">Loading your trips...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <section>
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-navy">Trips I Created</h1>
          <Link to="/trips/create" className="bg-teal text-white text-xs font-bold px-4 py-2.5 rounded-xl">
            + Create New Trip
          </Link>
        </div>

        {createdTrips.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
            You haven’t created any trips yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {createdTrips.map((trip) => (
              <div key={trip._id} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4">
                <div>
                  <span className="text-xs font-bold text-teal">{trip.destination?.name}</span>
                  <Link to={`/trips/${trip._id}`} className="block font-display font-bold text-lg text-navy mt-0.5 hover:text-teal">
                    {trip.tripTitle}
                  </Link>
                  <p className="text-xs text-slate-500 mt-1">
                    {new Date(trip.startDate).toLocaleDateString()} – {new Date(trip.endDate).toLocaleDateString()} •{' '}
                    {trip.occupiedCount}/{trip.maxTravellers} seats filled
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
                  <Link
                    to={`/trips/${trip._id}/chat`}
                    className="inline-flex items-center gap-1.5 bg-navy text-white text-xs font-bold px-3.5 py-2 rounded-xl"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-teal-light" /> Group Chat
                  </Link>
                  <Link
                    to={`/trips/edit/${trip._id}`}
                    className="inline-flex items-center gap-1.5 border border-slate-200 text-navy text-xs font-bold px-3.5 py-2 rounded-xl"
                  >
                    <Edit className="w-3.5 h-3.5" /> Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(trip._id)}
                    className="inline-flex items-center gap-1.5 text-rose-600 hover:bg-rose-50 text-xs font-bold px-3 py-2 rounded-xl"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="font-display font-bold text-2xl text-navy mb-6">Trips I Joined</h2>
        {joinedTrips.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
            You haven’t joined any trips yet. <Link to="/trips" className="text-teal font-bold">Browse available trips →</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {joinedTrips.map((trip) => (
              <div key={trip._id} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4">
                <div>
                  <span className="text-xs font-bold text-teal">
                    {trip.destination?.name} • Hosted by {trip.createdBy?.username}
                  </span>
                  <Link to={`/trips/${trip._id}`} className="block font-display font-bold text-lg text-navy mt-0.5 hover:text-teal">
                    {trip.tripTitle}
                  </Link>
                  <p className="text-xs text-slate-500 mt-1">
                    {new Date(trip.startDate).toLocaleDateString()} – {new Date(trip.endDate).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex gap-2 pt-3 border-t border-slate-100">
                  <Link
                    to={`/trips/${trip._id}/chat`}
                    className="inline-flex items-center gap-1.5 bg-teal text-white text-xs font-bold px-3.5 py-2 rounded-xl"
                  >
                    <MessageSquare className="w-3.5 h-3.5" /> Open Chat
                  </Link>
                  <button
                    onClick={() => handleLeave(trip._id)}
                    className="inline-flex items-center gap-1.5 text-rose-600 hover:bg-rose-50 text-xs font-bold px-3.5 py-2 rounded-xl"
                  >
                    <UserMinus className="w-3.5 h-3.5" /> Leave Trip
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
