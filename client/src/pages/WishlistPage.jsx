import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import DestinationCard from '../components/DestinationCard';

export default function WishlistPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/wishlist')
      .then((res) => setItems(res.data.wishlist || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-16 text-center text-sm text-slate-500">Loading saved wishlist...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-display font-bold text-3xl text-navy mb-2">Saved Wishlist</h1>
      <p className="text-sm text-slate-600 mb-8">Destinations you’ve bookmarked for future trips.</p>

      {items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <p className="font-bold text-navy">Your wishlist is empty</p>
          <Link to="/destinations" className="inline-block mt-3 text-xs font-bold text-teal hover:underline">
            Explore Destinations →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {items.map((w) => w.destinationId && <DestinationCard key={w._id} destination={w.destinationId} />)}
        </div>
      )}
    </div>
  );
}
