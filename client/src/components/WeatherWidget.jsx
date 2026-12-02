import { CloudSun, Droplets, Wind } from 'lucide-react';

export default function WeatherWidget({ weather, destinationName }) {
  if (!weather) return null;

  return (
    <div className="bg-gradient-to-br from-navy to-navy-light text-white rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider text-teal-light font-semibold">Live Weather</p>
          <h4 className="font-display font-bold text-lg mt-0.5">{destinationName}</h4>
        </div>
        <CloudSun className="w-9 h-9 text-accent" />
      </div>
      <div className="mt-4 flex items-baseline gap-3">
        <span className="text-3xl font-bold">{Math.round(weather.temperature)}°C</span>
        {weather.minTemp !== undefined && (
          <span className="text-xs text-slate-300">
            H: {Math.round(weather.maxTemp)}° / L: {Math.round(weather.minTemp)}°
          </span>
        )}
      </div>
      <div className="mt-4 pt-3 border-t border-white/10 flex items-center gap-5 text-xs text-slate-200">
        <span className="flex items-center gap-1.5">
          <Droplets className="w-3.5 h-3.5 text-teal-light" /> Humidity: {weather.humidity}%
        </span>
        <span className="flex items-center gap-1.5">
          <Wind className="w-3.5 h-3.5 text-teal-light" /> Wind: {weather.windSpeed} km/h
        </span>
      </div>
    </div>
  );
}
