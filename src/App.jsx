import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './firebase';
import { Dashboard } from './components/Dashboard';
import { NutritionTracker } from './components/NutritionTracker';
import { WorkoutLogger } from './components/WorkoutLogger';
import { ActivityTracker } from './components/ActivityTracker';
import { Profile } from './components/Profile';
import { Analytics } from './components/Analytics';
import { Login } from './components/Login';

// This function can be used to calculate macros for a given user profile.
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

export default function App() {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState('dashboard');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      localStorage.removeItem('vytrix_session');

      if (firebaseUser) {
        let profile = localStorage.getItem('vytrix_profile');
        let profileData = profile ? JSON.parse(profile) : null;

        // If no profile exists in local storage, or if the email doesn't match,
        // create a default profile. This prevents the sign-out loop on new devices.
        if (!profileData || profileData.email !== firebaseUser.email) {
          const defaultProfile = {
            name: firebaseUser.displayName || 'New User',
            email: firebaseUser.email,
            height: 170, weight: 70, age: 25, goal: 'maintain', activityLevel: 'moderate',
          };
          defaultProfile.macros = calculateMacros(defaultProfile);
          
          localStorage.setItem('vytrix_profile', JSON.stringify(defaultProfile));
          profileData = defaultProfile;
        }

        setUser(firebaseUser);
        setUserProfile(profileData);

      } else {
        setUser(null);
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleDemoLogin = (demoProfile) => {
    localStorage.setItem('vytrix_profile', JSON.stringify(demoProfile));
    localStorage.setItem('vytrix_session', 'active');
    setUser({ isDemo: true });
    setUserProfile(demoProfile);
  };

  const handleLogout = () => {
    if (user && !user.isDemo) {
      signOut(auth);
    }
    localStorage.removeItem('vytrix_profile');
    localStorage.removeItem('vytrix_session');
    setUser(null);
    setUserProfile(null);
    setCurrentView('dashboard');
  };
  
  const handleProfileUpdate = (profile) => {
    profile.macros = calculateMacros(profile); // Recalculate macros on profile update
    setUserProfile(profile);
    localStorage.setItem('vytrix_profile', JSON.stringify(profile));
  };

  if (loading) {
    return <div className="min-h-screen bg-bg flex items-center justify-center text-white">Loading...</div>;
  }
  
  const isAuthenticated = user && userProfile;

  return (
    <Router>
      <Routes>
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/" /> : <Login onDemoLogin={handleDemoLogin} />}
        />
        <Route
          path="*"
          element={
            isAuthenticated ? (
              <div className="min-h-screen bg-bg">
                <div className="fixed left-0 top-0 h-full w-56 bg-card border-r border-accent/20 p-6 flex flex-col">
                  <div className="mb-8">
                    <h1 className="text-2xl text-white mb-1">Fitness</h1>
                    <p className="text-sm text-muted">VYTRIX</p>
                  </div>
                  <nav className="space-y-1">
                    <NavButton label="Summary" active={currentView === 'dashboard'} onClick={() => setCurrentView('dashboard')} />
                    <NavButton label="Nutrition" active={currentView === 'nutrition'} onClick={() => setCurrentView('nutrition')} />
                    <NavButton label="Workouts" active={currentView === 'workout'} onClick={() => setCurrentView('workout')} />
                    <NavButton label="Activity" active={currentView === 'activity'} onClick={() => setCurrentView('activity')} />
                    <NavButton label="Trends" active={currentView === 'analytics'} onClick={() => setCurrentView('analytics')} />
                  </nav>
                  <div className="mt-auto space-y-3">
                    <button
                      onClick={() => setCurrentView('profile')}
                      className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                        currentView === 'profile' ? 'bg-accent/10 text-accent' : 'text-white hover:bg-accent/10'
                      }`}
                    >
                      {userProfile.name}
                    </button>
                    <button onClick={handleLogout} className="w-full text-left px-3 py-2 text-sm text-muted hover:text-white">
                      Sign Out
                    </button>
                  </div>
                </div>
                <div className="ml-56 p-12">
                  {currentView === 'dashboard' && <Dashboard userProfile={userProfile} />}
                  {currentView === 'nutrition' && <NutritionTracker userProfile={userProfile} />}
                  {currentView === 'workout' && <WorkoutLogger />}
                  {currentView === 'activity' && <ActivityTracker />}
                  {currentView === 'analytics' && <Analytics userProfile={userProfile} />}
                  {currentView === 'profile' && <Profile userProfile={userProfile} onUpdate={handleProfileUpdate} />}
                </div>
              </div>
            ) : (
              <Navigate to="/login" />
            )
          }
        />
      </Routes>
    </Router>
  );
}

function NavButton({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
        active ? 'bg-accent/10 text-accent' : 'text-white hover:bg-accent/10'
      }`}
    >
      {label}
    </button>
  );
}
