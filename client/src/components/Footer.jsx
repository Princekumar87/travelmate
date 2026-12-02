import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-navy text-slate-300 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-white font-display font-bold text-xl">
            <Compass className="w-6 h-6 text-teal" />
            TravelMate
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            Discover extraordinary destinations, co-plan itineraries, and connect with verified travel buddies in real time.
          </p>
        </div>

        <div>
          <h4 className="text-white font-semibold text-sm mb-3">Explore</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link to="/destinations" className="hover:text-teal">Destinations</Link></li>
            <li><Link to="/trips" className="hover:text-teal">Available Trips</Link></li>
            <li><Link to="/buddies" className="hover:text-teal">Travel Buddy Finder</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold text-sm mb-3">Traveller Tools</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link to="/trips/create" className="hover:text-teal">Host a Group Trip</Link></li>
            <li><Link to="/bookings" className="hover:text-teal">Manage Bookings</Link></li>
            <li><Link to="/wishlist" className="hover:text-teal">Saved Wishlist</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold text-sm mb-3">Platform Safety</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Atomic seat reservations, verified member trip rooms, and live capacity tracking ensure stress-free group travel.
          </p>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} TravelMate Platform. Built with MongoDB, Express, React, Node.js & Socket.IO.
      </div>
    </footer>
  );
}
