import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import api from '../services/api';
import DestinationCard from '../components/DestinationCard';
import { CardSkeleton } from '../components/Skeletons';

const CATEGORIES = ['All', 'Mountains', 'Beaches', 'Heritage', 'Adventure', 'City', 'Nature', 'Island', 'Culture'];

export default function ExploreDestinations() {
  const [searchParams] = useSearchParams();
  const [destinations, setDestinations] = useState([]);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState('All');
  const [maxBudget, setMaxBudget] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDestinations = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ page, limit: 6 });
        if (search.trim()) params.append('search', search.trim());
        if (category !== 'All') params.append('category', category);
        if (maxBudget) params.append('maxBudget', maxBudget);

        const { data } = await api.get(`/destinations?${params.toString()}`);
        setDestinations(data.destinations || []);
        setPagination(data.pagination || { total: 0, pages: 1 });
      } finally {
        setLoading(false);
      }
    };
    fetchDestinations();
  }, [search, category, maxBudget, page]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl text-navy">Explore Destinations</h1>
        <p className="text-sm text-slate-600 mt-1">
          Filter destinations by name, country, travel style, or estimated budget.
        </p>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-8 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="md:col-span-2 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search destination or country..."
            className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-teal"
          />
        </div>

        <div className="relative">
          <SlidersHorizontal className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <select
            value={category}
            onChange={(e) => {
              setPage(1);
              setCategory(e.target.value);
            }}
            className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-teal"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <input
            type="number"
            min="0"
            value={maxBudget}
            onChange={(e) => {
              setPage(1);
              setMaxBudget(e.target.value);
            }}
            placeholder="Max Budget ($ USD)"
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-teal"
          />
        </div>
      </div>

      {loading ? (
        <CardSkeleton count={6} />
      ) : destinations.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <p className="font-display font-bold text-lg text-navy">No matching destinations found</p>
          <p className="text-sm text-slate-500 mt-1">Try clearing your search or raising the maximum budget filter.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {destinations.map((dest) => (
              <DestinationCard key={dest._id} destination={dest} />
            ))}
          </div>

          {pagination.pages > 1 && (
            <div className="mt-10 flex justify-center gap-2">
              {Array.from({ length: pagination.pages }).map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setPage(idx + 1)}
                  className={`w-9 h-9 rounded-xl text-xs font-bold transition-colors ${
                    page === idx + 1
                      ? 'bg-navy text-white'
                      : 'bg-white border border-slate-200 text-slateDark hover:border-teal'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
