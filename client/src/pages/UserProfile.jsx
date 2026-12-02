import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function UserProfile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    username: user?.username || '',
    bio: user?.bio || '',
    profileImage: user?.profileImage || '',
    travelInterests: (user?.travelInterests || []).join(', '),
    preferredDestinations: (user?.preferredDestinations || []).join(', '),
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/auth/profile', {
        username: form.username.trim(),
        bio: form.bio.trim(),
        profileImage: form.profileImage.trim(),
        travelInterests: form.travelInterests
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        preferredDestinations: form.preferredDestinations
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setUser(data.user);
      localStorage.setItem('travelmate_user', JSON.stringify(data.user));
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
        <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
          <img src={form.profileImage} alt={user?.username} className="w-20 h-20 rounded-full object-cover border-2 border-teal" />
          <div>
            <h1 className="font-display font-bold text-2xl text-navy">{user?.username}</h1>
            <p className="text-xs text-slate-500">{user?.email}</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-navy mb-1">Username</label>
            <input
              type="text"
              required
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-navy mb-1">Profile Avatar URL</label>
            <input
              type="url"
              value={form.profileImage}
              onChange={(e) => setForm({ ...form, profileImage: e.target.value })}
              className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-navy mb-1">Bio</label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-navy mb-1">Travel Interests (comma separated)</label>
            <input
              type="text"
              value={form.travelInterests}
              onChange={(e) => setForm({ ...form, travelInterests: e.target.value })}
              className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-navy mb-1">Preferred Destinations (comma separated)</label>
            <input
              type="text"
              value={form.preferredDestinations}
              onChange={(e) => setForm({ ...form, preferredDestinations: e.target.value })}
              className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="bg-navy hover:bg-navy-light text-white font-bold text-sm px-6 py-3 rounded-xl transition-colors"
          >
            {saving ? 'Saving...' : 'Update Profile'}
          </button>
        </form>
      </div>
    </div>
  );
}
