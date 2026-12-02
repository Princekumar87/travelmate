import { Link } from 'react-router-dom';
import { Heart, MapPin, Calendar, DollarSign } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function DestinationCard({ destination }) {
  const { isAuthenticated, wishlistIds, toggleWishlist } = useAuth();
  const isWishlisted = wishlistIds.includes(destination._id);

  const handleWishlist = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please log in to save destinations to your wishlist');
      return;
    }
    try {
      const added = await toggleWishlist(destination._id);
      toast.success(added ? 'Saved to wishlist' : 'Removed from wishlist');
    } catch {
      toast.error('Could not update wishlist');
    }
  };

  return (
    <Link
      to={`/destinations/${destination._id}`}
      className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
    >
      <div className="relative h-56 overflow-hidden">
        <img
          src={destination.images?.[0]}
          alt={destination.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <span className="absolute top-3 left-3 bg-navy/85 backdrop-blur text-white text-xs font-semibold px-3 py-1 rounded-full">
          {destination.category}
        </span>
        <button
          onClick={handleWishlist}
          aria-label="Toggle Wishlist"
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur transition-colors ${
            isWishlisted ? 'bg-rose-500 text-white' : 'bg-white/90 text-slateDark hover:text-rose-500'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-1 text-xs font-medium text-teal">
            <MapPin className="w-3.5 h-3.5" />
            <span>{destination.country}</span>
          </div>
          <h3 className="font-display font-bold text-lg text-navy mt-1 group-hover:text-teal transition-colors">
            {destination.name}
          </h3>
          <p className="text-sm text-slate-600 line-clamp-2 mt-2">{destination.description}</p>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-teal" />
            {destination.bestTimeToVisit}
          </span>
          <span className="flex items-center gap-0.5 font-bold text-navy text-sm">
            <DollarSign className="w-4 h-4 text-accent" />
            {destination.estimatedBudget}
          </span>
        </div>
      </div>
    </Link>
  );
}
