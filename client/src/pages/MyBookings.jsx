import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Ticket, Calendar, XCircle } from 'lucide-react';
import api from '../services/api';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/bookings/my');
      setBookings(data.bookings || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Cancel this booking and release your reserved spots?')) return;
    try {
      await api.patch(`/bookings/${bookingId}/cancel`);
      toast.success('Booking cancelled and seats released');
      loadBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to cancel booking');
    }
  };

  if (loading) {
    return <div className="py-16 text-center text-sm text-slate-500">Loading your bookings...</div>;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="font-display font-bold text-3xl text-navy mb-2">My Trip Bookings</h1>
      <p className="text-sm text-slate-600 mb-8">
        View booking references, traveller counts, and manage active reservations.
      </p>

      {bookings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Ticket className="w-10 h-10 text-teal mx-auto mb-3" />
          <p className="font-bold text-navy">No bookings yet</p>
          <Link to="/trips" className="inline-block mt-3 text-xs font-bold text-teal hover:underline">
            Explore Available Trips →
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div
              key={b._id}
              className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold bg-navy/5 text-navy px-2.5 py-0.5 rounded">
                    {b.bookingReference}
                  </span>
                  <span
                    className={`text-xs font-bold uppercase px-2.5 py-0.5 rounded-full ${
                      b.bookingStatus === 'confirmed'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {b.bookingStatus}
                  </span>
                </div>
                <Link to={`/trips/${b.trip?._id}`} className="block font-display font-bold text-lg text-navy hover:text-teal">
                  {b.trip?.tripTitle}
                </Link>
                <p className="text-xs text-slate-500 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-teal" />
                  {b.trip?.startDate && new Date(b.trip.startDate).toLocaleDateString()} • {b.numberOfTravellers} Traveller(s)
                </p>
              </div>

              <div className="flex items-center gap-5">
                <div className="text-right">
                  <p className="text-xs text-slate-400">Total Paid</p>
                  <p className="font-extrabold text-xl text-navy">${b.totalAmount}</p>
                </div>

                {b.bookingStatus === 'confirmed' && (
                  <button
                    onClick={() => handleCancel(b._id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold"
                  >
                    <XCircle className="w-4 h-4" /> Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
