import { useState } from 'react';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth } from '../firebase';

export function Login({ onDemoLogin }) {
  const [isSignup, setIsSignup] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    height: 170,
    weight: 70,
    age: 25,
    goal: 'maintain',
    activityLevel: 'moderate',
  });

  const calculateMacros = (profileData) => {
    const { weight, goal, activityLevel, height, age } = profileData;
    const activityMultiplier = {
      sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, very_active: 1.9,
    };
    const bmr = 10 * weight + 6.25 * height - 5 * age + 5;
    let calories = bmr * activityMultiplier[activityLevel];
    if (goal === 'cut') calories -= 500;
    if (goal === 'bulk') calories += 300;
    const protein = weight * 2.2;
    const fats = weight * 1.0;
    const carbs = (calories - (protein * 4 + fats * 9)) / 4;
    return {
      calories: Math.round(calories), protein: Math.round(protein), carbs: Math.round(carbs), fats: Math.round(fats),
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      if (isSignup) {
        const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
        // Persist the user's name to their Firebase profile
        if (formData.name) {
            await updateProfile(userCredential.user, { displayName: formData.name });
        }

        const newProfile = {
            name: formData.name || 'User',
            email: formData.email,
            height: formData.height,
            weight: formData.weight,
            age: formData.age,
            goal: formData.goal,
            activityLevel: formData.activityLevel,
        };
        newProfile.macros = calculateMacros(newProfile);
        // This local storage item ensures the app has the data immediately on this device
        localStorage.setItem('vytrix_profile', JSON.stringify(newProfile));
      } else {
        await signInWithEmailAndPassword(auth, formData.email, formData.password);
      }
    } catch (error) {
        // Display a more user-friendly error message
        if (error.code === 'auth/email-already-in-use') {
            setError('This email address is already in use.');
        } else if (error.code === 'auth/weak-password') {
            setError('The password must be at least 6 characters long.');
        } else if (error.code === 'auth/invalid-email') {
            setError('Please enter a valid email address.');
        } else {
            setError('An unknown error occurred. Please try again.');
        }
        console.error("Firebase Auth Error:", error);
    }
  };

  const handleQuickDemo = () => {
    const demoProfile = {
      name: 'Alex Johnson',
      email: 'demo@vytrix.app',
      height: 175, weight: 75, age: 28, goal: 'bulk', activityLevel: 'active',
      macros: { calories: 2800, protein: 165, carbs: 350, fats: 83 },
    };
    onDemoLogin(demoProfile);
  };

  return (
    <div className="relative min-h-screen w-full">
      <video
        autoPlay
        loop
        muted
        playsInline
        className="fixed top-0 left-0 w-full h-full object-cover z-0"
        src="https://cdn.pixabay.com/video/2021/08/11/84799-586053441_large.mp4"
        style={{ backgroundImage: `url(https://cdn.pixabay.com/photo/2017/08/07/14/02/people-2604149_1280.jpg)` }}
      />
      <div className="absolute top-0 left-0 w-full h-full bg-black/60 z-10" />
      <div className="min-h-screen bg-transparent flex items-center justify-center p-8 z-20 relative">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-5xl text-white mb-2">Vytrix</h1>
            <p className="text-muted">Your personal health companion</p>
          </div>
          <div className="bg-card/80 backdrop-blur-sm rounded-2xl p-8">
            <div className="flex gap-2 mb-6 p-1 bg-accent/10 rounded-lg">
              <button
                onClick={() => setIsSignup(false)}
                className={`flex-1 py-2 rounded-md transition-all ${!isSignup ? 'bg-accent shadow-sm text-black' : 'text-muted'}`}
              >
                Sign In
              </button>
              <button
                onClick={() => setIsSignup(true)}
                className={`flex-1 py-2 rounded-md transition-all ${isSignup ? 'bg-accent shadow-sm text-black' : 'text-muted'}`}
              >
                Sign Up
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              {isSignup && (
                <div>
                  <label className="block text-sm text-muted mb-2">Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-accent/10 border-transparent text-white focus:outline-none focus:ring-2 focus:ring-accent"
                    placeholder="Your name"
                  />
                </div>
              )}
              <div>
                <label className="block text-sm text-muted mb-2">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-accent/10 border-transparent text-white focus:outline-none focus:ring-2 focus:ring-accent"
                  placeholder="your@email.com"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-muted mb-2">Password</label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-accent/10 border-transparent text-white focus:outline-none focus:ring-2 focus:ring-accent"
                  placeholder="Must be at least 6 characters"
                  required
                />
              </div>
              {isSignup && (
                <>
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
                </>
              )}
              <button
                type="submit"
                className="w-full py-3 rounded-lg bg-accent text-black hover:bg-accent/80 transition-colors"
              >
                {isSignup ? 'Create Account' : 'Sign In'}
              </button>
            </form>
            {error && <p className="text-red-500 text-center text-sm mt-4">{error}</p>}
            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-accent/20" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-card text-muted">or</span>
                </div>
              </div>
              <button
                onClick={handleQuickDemo}
                className="w-full mt-4 py-3 rounded-lg bg-accent/10 border border-transparent text-accent hover:bg-accent/20 transition-colors"
              >
                Try Demo
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
