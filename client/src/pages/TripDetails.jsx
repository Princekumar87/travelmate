import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Calendar,
  MapPin,
  MessageSquare,
  UserPlus,
  UserMinus,
  Edit,
  Trash2,
  Ticket,
  Star,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import CapacityBar from '../components/CapacityBar';
import CountdownTimer from '../components/CountdownTimer';

export default function TripDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { socket, onlineUserIds } = useSocket();

  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [travellerCount, setTravellerCount] = useState(1);
  const [bookingBusy, setBookingBusy] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });

  useEffect(() => {
    api
      .get(`/trips/${id}`)
      .then((res) => setTrip(res.data.trip))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!socket) return;
    const onUpdate = (updated) => {
      if (updated._id === id && !updated.deleted) {
        setTrip(updated);
      }
    };
    socket.on('trip:update', onUpdate);
    return () => socket.off('trip:update', onUpdate);
  }, [socket, id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-teal border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!trip) {
    return <div className="max-w-5xl mx-auto px-4 py-16 text-center font-bold text-navy">Trip not found.</div>;
  }

  const isCreator = user && trip.createdBy?._id === user._id;
  const isJoined = user && trip.joinedTravellers?.some((m) => m._id === user._id);
  const canChat = isCreator || isJoined;
  const hasStarted = new Date(trip.startDate) <= new Date();

  const handleJoin = async () => {
    if (!isAuthenticated) return navigate('/auth');
    try {
      const { data } = await api.post(`/trips/${id}/join`);
      setTrip(data.trip);
      toast.success('You joined the trip! Group chat unlocked.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to join trip');
    }
  };

  const handleLeave = async () => {
    try {
      const { data } = await api.post(`/trips/${id}/leave`);
      setTrip(data.trip);
      toast.success('You left the trip');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to leave trip');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this trip permanently?')) return;
    try {
      await api.delete(`/trips/${id}`);
      toast.success('Trip deleted');
      navigate('/my-trips');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) return navigate('/auth');
    setBookingBusy(true);
    try {
      const { data } = await api.post('/bookings', {
        tripId: id,
        numberOfTravellers: Number(travellerCount),
      });
      toast.success(`Booking confirmed! Ref: ${data.booking.bookingReference}`);
      navigate('/bookings');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setBookingBusy(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post(`/trips/${id}/reviews`, reviewForm);
      setTrip(data.trip);
      setReviewForm({ rating: 5, comment: '' });
      toast.success('Review submitted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add review');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="relative h-72 sm:h-96 rounded-3xl overflow-hidden bg-navy">
        <img
          src={trip.destination?.images?.[0]}
          alt={trip.tripTitle}
          className="w-full h-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/40 to-transparent" />
        <div className="absolute bottom-6 left-6 right-6 text-white flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <CountdownTimer targetDate={trip.startDate} />
            <h1 className="font-display font-extrabold text-2xl sm:text-4xl">{trip.tripTitle}</h1>
            <p className="text-sm text-slate-200 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-teal-light" />
              {trip.destination?.name}, {trip.destination?.country} •{' '}
              <Calendar className="w-4 h-4 text-accent" />
              {new Date(trip.startDate).toLocaleDateString()} – {new Date(trip.endDate).toLocaleDateString()}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {canChat && (
              <Link
                to={`/trips/${id}/chat`}
                className="inline-flex items-center gap-2 bg-teal hover:bg-teal-dark text-white font-bold text-sm px-5 py-2.5 rounded-xl shadow-lg"
              >
                <MessageSquare className="w-4 h-4" /> Open Group Chat
              </Link>
            )}

            {isCreator ? (
              <>
                <Link
                  to={`/trips/edit/${id}`}
                  className="inline-flex items-center gap-1.5 bg-white text-navy font-bold text-sm px-4 py-2.5 rounded-xl"
                >
                  <Edit className="w-4 h-4" /> Edit
                </Link>
                <button
                  onClick={handleDelete}
                  className="inline-flex items-center gap-1.5 bg-rose-600 text-white font-bold text-sm px-4 py-2.5 rounded-xl"
                >
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
              </>
            ) : isJoined ? (
              <button
                onClick={handleLeave}
                className="inline-flex items-center gap-2 bg-white/95 text-rose-600 font-bold text-sm px-4 py-2.5 rounded-xl"
              >
                <UserMinus className="w-4 h-4" /> Leave Trip
              </button>
            ) : (
              !hasStarted &&
              trip.availableSpots > 0 && (
                <button
                  onClick={handleJoin}
                  className="inline-flex items-center gap-2 bg-accent hover:bg-accent-hover text-navy font-bold text-sm px-5 py-2.5 rounded-xl"
                >
                  <UserPlus className="w-4 h-4" /> Join Trip
                </button>
              )
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="font-display font-bold text-xl text-navy">About This Trip</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{trip.description}</p>

            {trip.activities?.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {trip.activities.map((act) => (
                  <span key={act} className="px-3 py-1 rounded-full bg-teal/10 text-teal-dark text-xs font-semibold">
                    {act}
                  </span>
                ))}
              </div>
            )}
          </div>

          {trip.itinerary?.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h2 className="font-display font-bold text-xl text-navy">Day-by-Day Itinerary</h2>
              <div className="space-y-3">
                {trip.itinerary.map((day) => (
                  <div key={day.day} className="p-4 rounded-xl bg-sand border border-slate-200/70">
                    <p className="text-xs font-bold uppercase text-teal">Day {day.day}</p>
                    <h4 className="font-bold text-navy text-sm mt-0.5">{day.title}</h4>
                    {day.details && <p className="text-xs text-slate-600 mt-1">{day.details}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="font-display font-bold text-xl text-navy">Travellers on This Trip</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[trip.createdBy, ...(trip.joinedTravellers || [])].filter(Boolean).map((member, idx) => {
                const online = onlineUserIds.includes(member._id);
                return (
                  <div key={member._id} className="flex items-center gap-3 p-3 rounded-xl border border-slate-100">
                    <div className="relative">
                      <img src={member.profileImage} alt={member.username} className="w-10 h-10 rounded-full object-cover" />
                      {online && (
                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-navy">
                        {member.username}{' '}
                        {idx === 0 && (
                          <span className="text-[10px] uppercase bg-navy text-white px-2 py-0.5 rounded-full ml-1">
                            Host
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-slate-500 line-clamp-1">{member.bio}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-xl text-navy">
                Trip Reviews ({trip.reviews?.length || 0})
              </h2>
              {trip.averageRating > 0 && (
                <span className="inline-flex items-center gap-1 text-sm font-bold text-navy">
                  <Star className="w-4 h-4 text-accent fill-current" /> {trip.averageRating} / 5
                </span>
              )}
            </div>

            {isAuthenticated && !isCreator && (
              <form onSubmit={handleReviewSubmit} className="p-4 rounded-xl bg-sand space-y-3">
                <div className="flex items-center gap-3">
                  <label className="text-xs font-bold text-navy">Rating:</label>
                  <select
                    value={reviewForm.rating}
                    onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                    className="px-2.5 py-1 text-xs border border-slate-200 rounded-lg bg-white"
                  >
                    {[5, 4, 3, 2, 1].map((r) => (
                      <option key={r} value={r}>
                        {r} Stars
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  required
                  rows={2}
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  placeholder="Share feedback on this itinerary or host..."
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                />
                <button type="submit" className="bg-navy text-white text-xs font-bold px-4 py-2 rounded-xl">
                  Submit Review
                </button>
              </form>
            )}

            <div className="space-y-3">
              {trip.reviews?.map((rev) => (
                <div key={rev._id} className="p-3.5 rounded-xl border border-slate-100">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-navy">{rev.user?.username}</span>
                    <span className="text-xs font-bold text-accent">{'★'.repeat(rev.rating)}</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{rev.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5 sticky top-24">
            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-3xl font-extrabold text-navy">${trip.budgetPerPerson}</span>
                <span className="text-xs text-slate-500"> / person</span>
              </div>
              <span className="text-xs font-semibold text-teal">Atomic Seat Lock</span>
            </div>

            <CapacityBar occupied={trip.occupiedCount} max={trip.maxTravellers} />

            {!isCreator && !hasStarted && trip.availableSpots > 0 && (
              <form onSubmit={handleBooking} className="space-y-4 pt-3 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-bold text-navy mb-1">Number of Travellers</label>
                  <select
                    value={travellerCount}
                    onChange={(e) => setTravellerCount(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white"
                  >
                    {Array.from({ length: trip.availableSpots }).map((_, i) => (
                      <option key={i + 1} value={i + 1}>
                        {i + 1} Traveller{i > 0 ? 's' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="p-3.5 rounded-xl bg-sand flex items-center justify-between text-sm">
                  <span className="text-slate-600">Total Amount</span>
                  <span className="font-extrabold text-navy text-lg">
                    ${travellerCount * trip.budgetPerPerson}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={bookingBusy}
                  className="w-full inline-flex items-center justify-center gap-2 bg-navy hover:bg-navy-light text-white font-bold text-sm py-3.5 rounded-xl transition-colors"
                >
                  <Ticket className="w-4 h-4 text-accent" />
                  {bookingBusy ? 'Reserving Seats...' : 'Confirm Trip Booking'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
