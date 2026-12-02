import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Compass,
  Menu,
  X,
  Bell,
  Heart,
  PlusCircle,
  User,
  LogOut,
  Briefcase,
  Ticket,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { notifications, unreadCount, markAllNotificationsRead } = useSocket();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenu, setProfileMenu] = useState(false);
  const navigate = useNavigate();

  const navLinks = [
    { to: '/destinations', label: 'Explore' },
    { to: '/trips', label: 'Find Trips' },
    { to: '/buddies', label: 'Travel Buddies' },
  ];

  const handleLogout = () => {
    logout();
    setProfileMenu(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-navy flex items-center justify-center text-white group-hover:bg-teal transition-colors">
            <Compass className="w-5 h-5" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight text-navy">
            Travel<span className="text-teal">Mate</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-7">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors ${
                  isActive ? 'text-teal font-semibold' : 'text-slateDark hover:text-navy'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
          {isAuthenticated && (
            <>
              <NavLink
                to="/my-trips"
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors ${
                    isActive ? 'text-teal font-semibold' : 'text-slateDark hover:text-navy'
                  }`
                }
              >
                My Trips
              </NavLink>
              <NavLink
                to="/bookings"
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors ${
                    isActive ? 'text-teal font-semibold' : 'text-slateDark hover:text-navy'
                  }`
                }
              >
                Bookings
              </NavLink>
            </>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <Link
                to="/trips/create"
                className="inline-flex items-center gap-1.5 bg-teal hover:bg-teal-dark text-white text-sm font-semibold px-3.5 py-2 rounded-xl transition-colors"
              >
                <PlusCircle className="w-4 h-4" />
                Create Trip
              </Link>

              <Link
                to="/wishlist"
                className="p-2 rounded-xl text-slateDark hover:bg-slate-100 transition-colors"
                title="Wishlist"
              >
                <Heart className="w-5 h-5" />
              </Link>

              <div className="relative">
                <button
                  onClick={() => {
                    setNotifOpen(!notifOpen);
                    if (!notifOpen && unreadCount > 0) markAllNotificationsRead();
                  }}
                  className="relative p-2 rounded-xl text-slateDark hover:bg-slate-100 transition-colors"
                  aria-label="Notifications"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-accent" />
                  )}
                </button>
                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 p-3 z-50">
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                      <span className="text-xs font-bold uppercase tracking-wider text-navy">Notifications</span>
                      <button
                        onClick={() => setNotifOpen(false)}
                        className="text-xs text-slate-400 hover:text-slate-600"
                      >
                        Close
                      </button>
                    </div>
                    <div className="max-h-64 overflow-y-auto space-y-2">
                      {notifications.length === 0 ? (
                        <p className="text-xs text-slate-500 py-4 text-center">No notifications yet.</p>
                      ) : (
                        notifications.map((n) => (
                          <Link
                            key={n._id}
                            to={n.link || '/'}
                            onClick={() => setNotifOpen(false)}
                            className="block p-2.5 rounded-xl hover:bg-slate-50 transition-colors"
                          >
                            <p className="text-xs font-semibold text-navy">{n.title}</p>
                            <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="relative">
                <button
                  onClick={() => setProfileMenu(!profileMenu)}
                  className="flex items-center gap-2 pl-2 pr-3 py-1 rounded-full border border-slate-200 hover:border-teal transition-colors"
                >
                  <img
                    src={user?.profileImage}
                    alt={user?.username}
                    className="w-7 h-7 rounded-full object-cover"
                  />
                  <span className="text-sm font-medium text-navy">{user?.username}</span>
                </button>
                {profileMenu && (
                  <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50">
                    <Link
                      to="/profile"
                      onClick={() => setProfileMenu(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-slateDark hover:bg-slate-50"
                    >
                      <User className="w-4 h-4 text-teal" /> Profile
                    </Link>
                    <Link
                      to="/my-trips"
                      onClick={() => setProfileMenu(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-slateDark hover:bg-slate-50"
                    >
                      <Briefcase className="w-4 h-4 text-teal" /> My Trips
                    </Link>
                    <Link
                      to="/bookings"
                      onClick={() => setProfileMenu(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-slateDark hover:bg-slate-50"
                    >
                      <Ticket className="w-4 h-4 text-teal" /> My Bookings
                    </Link>
                    {user?.role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setProfileMenu(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-navy font-medium hover:bg-slate-50"
                      >
                        <ShieldCheck className="w-4 h-4 text-accent" /> Admin Dashboard
                      </Link>
                    )}
                    <hr className="my-1.5 border-slate-100" />
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to="/auth"
                className="text-sm font-semibold text-navy hover:text-teal px-3 py-2 transition-colors"
              >
                Log In
              </Link>
              <Link
                to="/auth?mode=register"
                className="bg-navy hover:bg-navy-light text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
              >
                Join Free
              </Link>
            </div>
          )}
        </div>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 rounded-xl text-navy hover:bg-slate-100"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-5 space-y-2">
          {navLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-sm font-medium text-slateDark"
            >
              {l.label}
            </Link>
          ))}
          {isAuthenticated ? (
            <>
              <Link to="/trips/create" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-semibold text-teal">
                + Create Trip
              </Link>
              <Link to="/my-trips" onClick={() => setMobileOpen(false)} className="block py-2 text-sm text-slateDark">
                My Trips
              </Link>
              <Link to="/bookings" onClick={() => setMobileOpen(false)} className="block py-2 text-sm text-slateDark">
                My Bookings
              </Link>
              <Link to="/wishlist" onClick={() => setMobileOpen(false)} className="block py-2 text-sm text-slateDark">
                Wishlist
              </Link>
              <Link to="/profile" onClick={() => setMobileOpen(false)} className="block py-2 text-sm text-slateDark">
                Profile ({user?.username})
              </Link>
              <button onClick={handleLogout} className="block py-2 text-sm font-semibold text-rose-600">
                Sign Out
              </button>
            </>
          ) : (
            <div className="pt-2 flex gap-3">
              <Link to="/auth" onClick={() => setMobileOpen(false)} className="flex-1 text-center py-2.5 border border-navy text-navy rounded-xl text-sm font-semibold">
                Log In
              </Link>
              <Link to="/auth?mode=register" onClick={() => setMobileOpen(false)} className="flex-1 text-center py-2.5 bg-navy text-white rounded-xl text-sm font-semibold">
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
