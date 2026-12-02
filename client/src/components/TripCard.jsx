import { Link } from 'react-router-dom';
import { Calendar, MapPin, ArrowRight } from 'lucide-react';
import CapacityBar from './CapacityBar';
import CountdownTimer from './CountdownTimer';
import { useSocket } from '../context/SocketContext';

export default function TripCard({ trip }) {
  const { onlineUserIds } = useSocket();
  const creatorOnline = onlineUserIds.includes(trip.createdBy?._id);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col">
      <div className="relative h-48 overflow-hidden">
        <img
          src={
            trip.destination?.images?.[0] ||
            'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=900&q=80'
          }
          alt={trip.tripTitle}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-3 left-3">
          <CountdownTimer targetDate={trip.startDate} />
        </div>
        <div className="absolute bottom-3 right-3 bg-navy/90 text-white px-3 py-1 rounded-xl text-sm font-bold">
          ${trip.budgetPerPerson} <span className="text-[11px] font-normal text-slate-300">/ person</span>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <div className="flex items-center gap-1 text-xs font-semibold text-teal">
            <MapPin className="w-3.5 h-3.5" />
            <span>
              {trip.destination?.name}, {trip.destination?.country}
            </span>
          </div>
          <Link to={`/trips/${trip._id}`}>
            <h3 className="font-display font-bold text-lg text-navy mt-1 hover:text-teal transition-colors line-clamp-1">
              {trip.tripTitle}
            </h3>
          </Link>
          <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-2">
            <Calendar className="w-3.5 h-3.5 text-accent" />
            {new Date(trip.startDate).toLocaleDateString()} – {new Date(trip.endDate).toLocaleDateString()}
          </p>
        </div>

        <CapacityBar occupied={trip.occupiedCount} max={trip.maxTravellers} />

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="relative">
              <img
                src={trip.createdBy?.profileImage}
                alt={trip.createdBy?.username}
                className="w-8 h-8 rounded-full object-cover"
              />
              {creatorOnline && (
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full" />
              )}
            </div>
            <div>
              <p className="text-xs font-semibold text-navy">{trip.createdBy?.username}</p>
              <p className="text-[11px] text-slate-400">Trip Host</p>
            </div>
          </div>

          <Link
            to={`/trips/${trip._id}`}
            className="inline-flex items-center gap-1 text-xs font-bold text-teal hover:text-navy transition-colors"
          >
            Details <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
