import { Link } from 'react-router-dom';
import { Radio } from 'lucide-react';
import { useSocket } from '../context/SocketContext';

export default function LiveActivityFeed() {
  const { activities } = useSocket();

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-teal" />
          </span>
          <h3 className="font-display font-bold text-sm text-navy">Live Community Activity</h3>
        </div>
        <Radio className="w-4 h-4 text-teal" />
      </div>

      {activities.length === 0 ? (
        <p className="text-xs text-slate-500 py-4 text-center">
          Real-time updates will appear here as travellers create and join trips.
        </p>
      ) : (
        <ul className="space-y-3 max-h-80 overflow-y-auto pr-1">
          {activities.map((item) => (
            <li key={item._id} className="flex items-start gap-3 text-xs border-b border-slate-100 pb-2.5 last:border-0">
              <img
                src={item.actor?.profileImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                alt={item.actor?.username}
                className="w-7 h-7 rounded-full object-cover shrink-0 mt-0.5"
              />
              <div className="flex-1 min-w-0">
                <p className="text-slateDark leading-snug">{item.message}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[11px] text-slate-400">
                    {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  {item.trip && (
                    <Link to={`/trips/${item.trip}`} className="text-[11px] font-semibold text-teal hover:underline">
                      View Trip →
                    </Link>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
