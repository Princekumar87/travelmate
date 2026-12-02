import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus, Trash2 } from 'lucide-react';
import api from '../services/api';

export default function CreateTrip() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [destinations, setDestinations] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    tripTitle: '',
    destination: searchParams.get('destination') || '',
    startDate: '',
    endDate: '',
    budgetPerPerson: '',
    maxTravellers: 6,
    description: '',
    activities: '',
    itinerary: [{ day: 1, title: '', details: '' }],
  });

  useEffect(() => {
    api.get('/destinations?limit=50').then((res) => {
      setDestinations(res.data.destinations || []);
    });

    if (isEditMode) {
      api.get(`/trips/${id}`).then((res) => {
        const t = res.data.trip;
        setForm({
          tripTitle: t.tripTitle,
          destination: t.destination?._id || t.destination,
          startDate: t.startDate?.slice(0, 10),
          endDate: t.endDate?.slice(0, 10),
          budgetPerPerson: t.budgetPerPerson,
          maxTravellers: t.maxTravellers,
          description: t.description,
          activities: (t.activities || []).join(', '),
          itinerary: t.itinerary?.length ? t.itinerary : [{ day: 1, title: '', details: '' }],
        });
      });
    }
  }, [id, isEditMode]);

  const addDay = () => {
    setForm((prev) => ({
      ...prev,
      itinerary: [...prev.itinerary, { day: prev.itinerary.length + 1, title: '', details: '' }],
    }));
  };

  const removeDay = (idx) => {
    setForm((prev) => ({
      ...prev,
      itinerary: prev.itinerary
        .filter((_, i) => i !== idx)
        .map((item, i) => ({ ...item, day: i + 1 })),
    }));
  };

  const updateDay = (idx, field, val) => {
    setForm((prev) => ({
      ...prev,
      itinerary: prev.itinerary.map((item, i) => (i === idx ? { ...item, [field]: val } : item)),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (new Date(form.endDate) < new Date(form.startDate)) {
      toast.error('End date must be on or after the start date');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        budgetPerPerson: Number(form.budgetPerPerson),
        maxTravellers: Number(form.maxTravellers),
        activities: form.activities
          .split(',')
          .map((a) => a.trim())
          .filter(Boolean),
        itinerary: form.itinerary.filter((item) => item.title.trim()),
      };

      if (isEditMode) {
        await api.put(`/trips/${id}`, payload);
        toast.success('Trip updated successfully');
        navigate(`/trips/${id}`);
      } else {
        const { data } = await api.post('/trips', payload);
        toast.success('Trip published! Travellers notified in real time.');
        navigate(`/trips/${data.trip._id}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save trip');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-10">
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-navy">
          {isEditMode ? 'Edit Group Trip' : 'Create a New Group Trip'}
        </h1>
        <p className="text-sm text-slate-500 mt-1 mb-7">
          Publish your travel dates, per-person budget, and day-by-day plan to attract compatible travel buddies.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-navy mb-1">Trip Title</label>
            <input
              type="text"
              required
              value={form.tripTitle}
              onChange={(e) => setForm({ ...form, tripTitle: e.target.value })}
              placeholder="e.g. 6-Day Himalayan Trek & Old Manali Cafes"
              className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-teal"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-navy mb-1">Destination</label>
              <select
                required
                value={form.destination}
                onChange={(e) => setForm({ ...form, destination: e.target.value })}
                className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-teal"
              >
                <option value="">Select destination...</option>
                {destinations.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name} ({d.country})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-navy mb-1">Budget / Person ($)</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={form.budgetPerPerson}
                  onChange={(e) => setForm({ ...form, budgetPerPerson: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-teal"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-navy mb-1">Max Travellers</label>
                <input
                  type="number"
                  required
                  min="2"
                  max="50"
                  value={form.maxTravellers}
                  onChange={(e) => setForm({ ...form, maxTravellers: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-teal"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-navy mb-1">Start Date</label>
              <input
                type="date"
                required
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-teal"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-navy mb-1">End Date</label>
              <input
                type="date"
                required
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-teal"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-navy mb-1">Trip Overview & Expectations</label>
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe the pace of travel, accommodation style, and what's included..."
              className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-teal"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-navy mb-1">Key Activities (comma separated)</label>
            <input
              type="text"
              value={form.activities}
              onChange={(e) => setForm({ ...form, activities: e.target.value })}
              placeholder="e.g. Trekking, Local Food Tour, Kayaking, Photography"
              className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-teal"
            />
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-navy">Day-by-Day Itinerary</label>
              <button
                type="button"
                onClick={addDay}
                className="inline-flex items-center gap-1 text-xs font-bold text-teal hover:text-navy"
              >
                <Plus className="w-3.5 h-3.5" /> Add Day
              </button>
            </div>

            {form.itinerary.map((item, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-sand border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-navy">Day {item.day}</span>
                  {form.itinerary.length > 1 && (
                    <button type="button" onClick={() => removeDay(idx)} className="text-rose-500 hover:text-rose-700">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  placeholder="Day headline (e.g., Arrival & Sunset Point)"
                  value={item.title}
                  onChange={(e) => updateDay(idx, 'title', e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl"
                />
                <input
                  type="text"
                  placeholder="Brief details of activities..."
                  value={item.details}
                  onChange={(e) => updateDay(idx, 'details', e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl"
                />
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-navy hover:bg-navy-light disabled:opacity-60 text-white font-bold text-sm py-3.5 rounded-xl transition-colors"
          >
            {submitting ? 'Saving Trip...' : isEditMode ? 'Save Changes' : 'Publish Trip'}
          </button>
        </form>
      </div>
    </div>
  );
}
