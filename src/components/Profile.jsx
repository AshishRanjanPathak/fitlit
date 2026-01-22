import { useState } from 'react';
import { updateProfile } from 'firebase/auth';
import { auth } from '../firebase';

export function Profile({ userProfile, onUpdate }) {
  const [formData, setFormData] = useState(userProfile);
  const [error, setError] = useState(null);

  const handleSave = async () => {
    setError(null);
    try {
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, { displayName: formData.name });
      }
      onUpdate(formData);
    } catch (err) {
      setError('Failed to update profile. Please try again.');
      console.error('Profile update error:', err);
    }
  };

  return (
    <div>
      <h1 className="text-3xl text-white mb-6">Your Profile</h1>
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-muted mb-2">Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-accent/10 border-transparent text-white focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm text-muted mb-2">Height (cm)</label>
              <input
                type="number"
                value={formData.height}
                onChange={(e) => setFormData({ ...formData, height: Number(e.target.value) })}
                className="w-full px-3 py-3 rounded-lg bg-accent/10 border-transparent text-white focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-sm text-muted mb-2">Weight (kg)</label>
              <input
                type="number"
                value={formData.weight}
                onChange={(e) => setFormData({ ...formData, weight: Number(e.target.value) })}
                className="w-full px-3 py-3 rounded-lg bg-accent/10 border-transparent text-white focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-sm text-muted mb-2">Age</label>
              <input
                type="number"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: Number(e.target.value) })}
                className="w-full px-3 py-3 rounded-lg bg-accent/10 border-transparent text-white focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm text-muted mb-2">Goal</label>
            <select
              value={formData.goal}
              onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-accent/10 border-transparent text-white focus:outline-none focus:ring-2 focus:ring-accent"
            >
              <option value="cut">Cut (Lose Fat)</option>
              <option value="maintain">Maintain</option>
              <option value="bulk">Bulk (Build Muscle)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-muted mb-2">Activity Level</label>
            <select
              value={formData.activityLevel}
              onChange={(e) => setFormData({ ...formData, activityLevel: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-accent/10 border-transparent text-white focus:outline-none focus:ring-2 focus:ring-accent"
            >
              <option value="sedentary">Sedentary</option>
              <option value="light">Light</option>
              <option value="moderate">Moderate</option>
              <option value="active">Active</option>
              <option value="very_active">Very Active</option>
            </select>
          </div>
          <div className="flex gap-4">
            <button
              onClick={handleSave}
              className="px-6 py-2 rounded-lg bg-accent text-black hover:bg-accent/80 transition-colors"
            >
              Save Changes
            </button>
          </div>
          {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
        </div>
    </div>
  );
}
