export default function MapEmbed({ lat, lng, label }) {
  if (!lat || !lng) return null;
  const bbox = `${lng - 0.08},${lat - 0.06},${lng + 0.08},${lat + 0.06}`;
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`;

  return (
    <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-sm">
      <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
        <span className="text-xs font-semibold text-navy">Interactive Location Map — {label}</span>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`}
          target="_blank"
          rel="noreferrer"
          className="text-xs font-semibold text-teal hover:underline"
        >
          Open in Google Maps ↗
        </a>
      </div>
      <iframe
        title={`Map of ${label}`}
        src={src}
        className="w-full h-64 border-0"
        loading="lazy"
      />
    </div>
  );
}
