import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Compass, Users, ShieldCheck, MessageSquare, ArrowRight, Star } from 'lucide-react';
import api from '../services/api';
import DestinationCard from '../components/DestinationCard';
import TripCard from '../components/TripCard';
import LiveActivityFeed from '../components/LiveActivityFeed';
import { CardSkeleton } from '../components/Skeletons';

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [destinations, setDestinations] = useState([]);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [destRes, tripRes] = await Promise.all([
          api.get('/destinations?limit=3'),
          api.get('/trips?availableOnly=true'),
        ]);
        setDestinations(destRes.data.destinations || []);
        setTrips((tripRes.data.trips || []).slice(0, 3));
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    navigate(`/destinations?search=${encodeURIComponent(searchQuery)}`);
  };

  return (
    <div>
      <section className="relative bg-navy text-white overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1800&q=80"
          alt="Travellers overlooking mountain valley"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="max-w-3xl space-y-6">
            <span className="inline-block bg-teal/20 border border-teal/40 text-teal-light text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full">
              Real-Time Group Travel & Buddy Matching
            </span>
            <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-tight">
              Discover Places. Find Your People. Travel Together.
            </h1>
            <p className="text-lg text-slate-200 leading-relaxed max-w-2xl">
              Explore curated destinations, publish open group itineraries, reserve verified spots atomically, and coordinate with your travel crew in live Socket.IO rooms.
            </p>

            <form
              onSubmit={handleHeroSearch}
              className="bg-white p-2 rounded-2xl shadow-xl flex flex-col sm:flex-row gap-2 max-w-2xl"
            >
              <div className="flex-1 flex items-center gap-3 px-4 py-2.5 text-slateDark">
                <Search className="w-5 h-5 text-teal shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Where do you want to go? (e.g., Manali, Kyoto, Bali...)"
                  className="w-full text-sm focus:outline-none bg-transparent"
                />
              </div>
              <button
                type="submit"
                className="bg-accent hover:bg-accent-hover text-navy font-bold text-sm px-6 py-3.5 rounded-xl transition-colors"
              >
                Explore Destinations
              </button>
            </form>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-teal">Curated Escapes</p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-navy mt-1">
              Popular Destinations
            </h2>
          </div>
          <Link
            to="/destinations"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal hover:text-navy"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {loading ? (
          <CardSkeleton count={3} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {destinations.map((dest) => (
              <DestinationCard key={dest._id} destination={dest} />
            ))}
          </div>
        )}
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-teal">Open Group Itineraries</p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-navy mt-1">
              Featured Upcoming Trips
            </h2>
          </div>
          <Link
            to="/trips"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal hover:text-navy"
          >
            Browse All Trips <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3">
            {loading ? (
              <CardSkeleton count={3} />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {trips.map((trip) => (
                  <TripCard key={trip._id} trip={trip} />
                ))}
              </div>
            )}
          </div>
          <div className="lg:col-span-1">
            <LiveActivityFeed />
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-bold uppercase tracking-wider text-teal">Simple Workflow</p>
          <h2 className="font-display font-bold text-3xl text-navy mt-1">How TravelMate Works</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: Compass,
              title: '1. Pick a Destination or Trip',
              desc: 'Filter destinations by budget and season, inspect live weather, or browse peer-hosted group itineraries.',
            },
            {
              icon: Users,
              title: '2. Join or Book Your Spot',
              desc: 'Join an open trip or reserve multiple seats atomically with transparent per-person pricing.',
            },
            {
              icon: MessageSquare,
              title: '3. Plan Together in Live Chat',
              desc: 'Unlock the private trip Socket.IO room to coordinate flights, stays, and daily activities with your crew.',
            },
          ].map((step) => (
            <div key={step.title} className="bg-white p-7 rounded-2xl border border-slate-200/80 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-teal/10 text-teal flex items-center justify-center mb-5">
                <step.icon className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-lg text-navy">{step.title}</h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal">
              <ShieldCheck className="w-4 h-4" /> Why Travel With Buddies?
            </span>
            <h2 className="font-display font-bold text-3xl text-navy">
              Split Costs, Share Experiences & Travel Safer
            </h2>
            <ul className="space-y-3 text-sm text-slate-600">
              <li>• Share private transport, guides, and villa stays to cut per-person expenses by up to 40%.</li>
              <li>• Match with travellers who share your pace—from sunrise mountain trekkers to street-food explorers.</li>
              <li>• Every trip room is strictly restricted to verified trip creators and joined members.</li>
            </ul>
          </div>

          <div className="space-y-4">
            {[
              {
                name: 'Ananya Sharma',
                route: 'Manali Snow Week',
                quote:
                  'Found 4 awesome co-travellers within two days of posting my Solang itinerary. The live trip chat made splitting cabs effortless.',
              },
              {
                name: 'Rohan Mehta',
                route: 'Kyoto Cultural Trail',
                quote:
                  'Seeing real-time seat availability and traveller profiles gave me complete confidence before booking my first group trip.',
              },
            ].map((t) => (
              <div key={t.name} className="p-5 rounded-2xl bg-sand border border-slate-200/80">
                <div className="flex items-center gap-1 text-accent mb-2">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-slateDark italic">“{t.quote}”</p>
                <p className="text-xs font-bold text-navy mt-3">
                  {t.name} <span className="font-normal text-slate-500">• {t.route}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
        <div className="bg-navy rounded-3xl p-10 sm:p-14 text-center text-white space-y-5">
          <h2 className="font-display font-bold text-3xl sm:text-4xl">
            Ready to Launch Your Next Group Adventure?
          </h2>
          <p className="text-slate-300 max-w-xl mx-auto text-sm sm:text-base">
            Create an itinerary in under two minutes or join an existing departure with open seats today.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <Link
              to="/trips/create"
              className="bg-teal hover:bg-teal-dark text-white font-bold text-sm px-6 py-3.5 rounded-xl transition-colors"
            >
              Create a Trip
            </Link>
            <Link
              to="/trips"
              className="bg-white/10 hover:bg-white/20 text-white font-bold text-sm px-6 py-3.5 rounded-xl transition-colors"
            >
              Browse Open Trips
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
