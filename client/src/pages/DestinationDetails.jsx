import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Calendar, DollarSign, Heart, PlusCircle, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import TripCard from '../components/TripCard';
import WeatherWidget from '../components/WeatherWidget';
import MapEmbed from '../components/MapEmbed';

export default function DestinationDetails() {
  const { id } = useParams();
  const { isAuthenticated, wishlistIds, toggleWishlist } = useAuth();
  const [destination, setDestination] = useState(null);
  const [relatedTrips, setRelatedTrips] = useState([]);
  const [weather, setWeather] = useState(null);
  const [activeImg, setActiveImg] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDetails = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/destinations/${id}`);
        setDestination(data.destination);
        setRelatedTrips(data.relatedTrips || []);
        setWeather(data.weather);
      } finally {
        setLoading(false);
      }
    };
    loadDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 flex justify-center">
        <div className="w-10 h-10 border-4 border-teal border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!destination) {
    return <div className="max-w-7xl mx-auto px-4 py-16 text-center text-navy font-bold">Destination not found.</div>;
  }

  const isWishlisted = wishlistIds.includes(destination._id);

  const handleWishlist = async () => {
    if (!isAuthenticated) {
      toast.error('Please log in to save to wishlist');
      return;
    }
    const added = await toggleWishlist(destination._id);
    toast.success(added ? 'Added to wishlist' : 'Removed from wishlist');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-teal">
            <MapPin className="w-4 h-4" />
            <span>{destination.country}</span>
            <span className="px-2.5 py-0.5 rounded-full bg-teal/10 text-teal text-xs">{destination.category}</span>
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-navy mt-1">{destination.name}</h1>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleWishlist}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-colors ${
              isWishlisted
                ? 'bg-rose-50 border-rose-200 text-rose-600'
                : 'bg-white border-slate-200 text-navy hover:border-teal'
            }`}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
            {isWishlisted ? 'Saved' : 'Save to Wishlist'}
          </button>

          <Link
            to={`/trips/create?destination=${destination._id}`}
            className="inline-flex items-center gap-2 bg-teal hover:bg-teal-dark text-white text-sm font-bold px-5 py-2.5 rounded-xl transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            Create Trip Here
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 h-80 sm:h-[420px] rounded-3xl overflow-hidden bg-slate-200">
          <img
            src={destination.images?.[activeImg] || destination.images?.[0]}
            alt={destination.name}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex lg:flex-col gap-3 overflow-x-auto">
          {destination.images?.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setActiveImg(idx)}
              className={`h-24 lg:h-48 w-36 lg:w-full rounded-2xl overflow-hidden border-2 shrink-0 transition-all ${
                activeImg === idx ? 'border-teal ring-2 ring-teal/30' : 'border-transparent opacity-80 hover:opacity-100'
              }`}
            >
              <img src={img} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="font-display font-bold text-xl text-navy">About {destination.name}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{destination.description}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3">
              <div className="p-4 rounded-xl bg-sand border border-slate-200/70 flex items-center gap-3">
                <DollarSign className="w-6 h-6 text-accent" />
                <div>
                  <p className="text-xs text-slate-500">Estimated Trip Budget</p>
                  <p className="font-bold text-navy">${destination.estimatedBudget} / person</p>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-sand border border-slate-200/70 flex items-center gap-3">
                <Calendar className="w-6 h-6 text-teal" />
                <div>
                  <p className="text-xs text-slate-500">Best Time to Visit</p>
                  <p className="font-bold text-navy">{destination.bestTimeToVisit}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h3 className="font-display font-bold text-lg text-navy mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-accent" /> Popular Attractions
            </h3>
            <div className="flex flex-wrap gap-2.5">
              {destination.popularAttractions?.map((attr) => (
                <span
                  key={attr}
                  className="px-3.5 py-2 rounded-xl bg-navy/5 text-navy text-xs font-semibold"
                >
                  {attr}
                </span>
              ))}
            </div>
          </div>

          <MapEmbed
            lat={destination.coordinates?.lat}
            lng={destination.coordinates?.lng}
            label={destination.name}
          />
        </div>

        <div className="space-y-6">
          <WeatherWidget weather={weather} destinationName={destination.name} />
        </div>
      </div>

      <section className="pt-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display font-bold text-2xl text-navy">
            Available Trips to {destination.name}
          </h2>
          <Link
            to={`/trips/create?destination=${destination._id}`}
            className="text-sm font-bold text-teal hover:underline"
          >
            + Host a New Trip
          </Link>
        </div>

        {relatedTrips.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
            <p className="font-bold text-navy">No upcoming trips scheduled yet.</p>
            <p className="text-xs text-slate-500 mt-1">Be the first to create an itinerary for {destination.name}!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedTrips.map((trip) => (
              <TripCard key={trip._id} trip={trip} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
