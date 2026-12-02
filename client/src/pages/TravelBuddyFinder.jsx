import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Sparkles } from 'lucide-react';
import api from '../services/api';
import { useSocket } from '../context/SocketContext';

export default function TravelBuddyFinder() {
  const { onlineUserIds } = useSocket();
  const [buddies, setBuddies] = useState([]);
  const [search, setSearch] = useState('');
  const [interest, setInterest] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadBuddies = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search.trim()) params.append('search', search.trim());
        if (interest !== 'All') params.append('interest', interest);
        const { data } = await api.get(`/users/buddies?${params.toString()}`);
        setBuddies(data.buddies || []);
      } finally {
        setLoading(false);
      }
    };
    loadBuddies();
  }, [search, interest]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl text-navy">Travel Buddy Finder</h1>
        <p className="text-sm text-slate-600 mt-1">
          Discover fellow explorers by shared travel interests and connect through their upcoming group trips.
        </p>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 mb-8 flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by username, bio, or preferred destination..."
            className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-xl"
          />
        </div>
        <select
          value={interest}
          onChange={(e) => setInterest(e.target.value)}
          className="px-4 py-2 text-sm border border-slate-200 rounded-xl bg-white"
        >
          {['All', 'Adventure', 'Mountains', 'Beaches', 'Culture', 'Food', 'Photography', 'Heritage'].map((i) => (
            <option key={i} value={i}>
              {i === 'All' ? 'All Interests' : i}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-slate-500">Finding travel buddies...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {buddies.map((buddy) => {
            const isOnline = onlineUserIds.includes(buddy._id);
            return (
              <div key={buddy._id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center gap-3.5">
                    <div className="relative">
                      <img
                        src={buddy.profileImage}
                        alt={buddy.username}
                        className="w-14 h-14 rounded-full object-cover"
                      />
                      <span
                        className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white ${
                          isOnline ? 'bg-emerald-500' : 'bg-slate-300'
                        }`}
                      />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-lg text-navy">{buddy.username}</h3>
                      <span className="text-xs font-medium text-teal">
                        {isOnline ? 'Online Now' : 'Offline'}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 mt-3 leading-relaxed">{buddy.bio}</p>

                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {buddy.travelInterests?.map((tag) => (
                      <span key={tag} className="px-2.5 py-1 rounded-full bg-sand text-navy text-[11px] font-semibold">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <p className="text-xs font-bold text-navy mb-2 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-accent" /> Upcoming Hosted Trips
                  </p>
                  {buddy.upcomingTrips?.length > 0 ? (
                    <div className="space-y-1.5">
                      {buddy.upcomingTrips.map((t) => (
                        <Link
                          key={t._id}
                          to={`/trips/${t._id}`}
                          className="block text-xs font-semibold text-teal hover:underline truncate"
                        >
                          → {t.tripTitle} ({t.destination?.name})
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">No upcoming trips hosted yet.</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
