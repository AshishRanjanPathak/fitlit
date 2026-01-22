import { useState, useEffect } from 'react';
import { Plus, Play, X, Dumbbell, Flame, TrendingUp, CheckCircle } from 'lucide-react';

// Mock Strava integration setup
const STRAVA_CLIENT_ID = process.env.REACT_APP_STRAVA_CLIENT_ID;

function useStrava() {
  const [stravaConnected, setStravaConnected] = useState(false);

  const connectStrava = () => {
    const redirectUri = window.location.origin;
    const scope = 'read,activity:read_all';
    const url = `https://www.strava.com/oauth/authorize?client_id=${STRAVA_CLIENT_ID}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}`;
    window.location.href = url;
  };

  // In a real app, you would handle the OAuth callback and fetch data
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has('code') && params.has('scope')) {
      setStravaConnected(true);
      // Here you would exchange the code for an access token
      console.log('Strava authorization code received:', params.get('code'));
    }
  }, []);

  return { stravaConnected, connectStrava };
}

function WorkoutTemplateCard({ template, onSelect }) {
  return (
    <button
      onClick={() => onSelect(template)}
      className="w-full p-6 text-left bg-card rounded-lg hover:bg-accent/10 transition-colors duration-300"
    >
      <h4 className="text-xl font-bold text-white mb-2">{template.name}</h4>
      <p className="text-muted mb-4">{template.exercises.length} exercises</p>
      <div className="flex flex-wrap gap-2">
        {template.exercises.slice(0, 3).map(ex => (
            <span key={ex} className="px-2 py-1 text-xs font-medium text-accent bg-accent/10 rounded-full">
                {ex}
            </span>
        ))}
      </div>
    </button>
  );
}

function ActiveWorkout({ workout, onUpdate, onFinish }) {
    return (
      <div className="bg-card p-6 rounded-lg animate-fade-in">
        <div className="flex items-center justify-between mb-6">
            <div>
                <h2 className="text-2xl font-bold text-accent">{workout.name}</h2>
                <p className="text-muted">Workout in progress...</p>
            </div>
            <button
                onClick={onFinish}
                className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium bg-accent text-black hover:bg-accent/80 h-11 px-6"
            >
                <CheckCircle className="w-5 h-5 mr-2" />
                Finish Workout
            </button>
        </div>
  
        <div className="space-y-4">
          {workout.exercises.map((exercise, exIdx) => (
            <div key={exercise.id} className="p-4 border border-accent/20 rounded-lg">
              <h3 className="font-semibold text-white mb-4">{exercise.name}</h3>
              <div className="space-y-3">
                <div className="grid grid-cols-4 gap-4 text-sm font-medium text-muted px-2">
                  <span>Set</span>
                  <span>Weight (kg)</span>
                  <span>Reps</span>
                  <span>Done</span>
                </div>
                {exercise.sets.map((set, setIdx) => (
                  <div key={set.id} className="grid grid-cols-4 gap-4 items-center">
                    <span className="font-bold text-accent text-center">{setIdx + 1}</span>
                    <input
                      type="number"
                      value={set.weight || ''}
                      onChange={e => onUpdate(exIdx, setIdx, 'weight', e.target.value)}
                      className="w-full py-2 px-3 bg-accent/10 border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                      placeholder="0"
                    />
                    <input
                      type="number"
                      value={set.reps || ''}
                      onChange={e => onUpdate(exIdx, setIdx, 'reps', e.target.value)}
                      className="w-full py-2 px-3 bg-accent/10 border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                      placeholder="0"
                    />
                    <div className="text-center">
                        <input type="checkbox" className="h-5 w-5 text-accent bg-transparent rounded border-muted focus:ring-accent" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
}

export function WorkoutLogger() {
  const [workouts, setWorkouts] = useState([]);
  const [currentWorkout, setCurrentWorkout] = useState(null);
  const [showTemplates, setShowTemplates] = useState(false);
  const { stravaConnected, connectStrava } = useStrava();

  useEffect(() => {
    const saved = localStorage.getItem('vytrix_workouts');
    if (saved) setWorkouts(JSON.parse(saved));
  }, []);

  const workoutTemplates = [
    { name: 'Full Body Strength', exercises: ['Squats', 'Bench Press', 'Barbell Rows', 'Overhead Press', 'Deadlifts'] },
    { name: 'Upper Body Hypertrophy', exercises: ['Pull-ups', 'Incline DB Press', 'Seated Cable Rows', 'Lateral Raises', 'Bicep Curls', 'Tricep Pushdowns'] },
    { name: 'Lower Body Power', exercises: ['Power Cleans', 'Box Jumps', 'Front Squats', 'Romanian Deadlifts', 'Calf Raises'] },
  ];

  const startWorkout = (template) => {
    setCurrentWorkout({
      id: Date.now().toString(),
      date: new Date().toISOString(),
      name: template.name,
      exercises: template.exercises.map((name, idx) => ({
        id: idx.toString(),
        name,
        sets: Array(3).fill(null).map((_, i) => ({ id: i.toString(), reps: '', weight: '', completed: false }))
      })),
    });
    setShowTemplates(false);
  };

  const updateSet = (exIdx, setIdx, field, value) => {
    const updatedWorkout = { ...currentWorkout };
    updatedWorkout.exercises[exIdx].sets[setIdx][field] = value;
    setCurrentWorkout(updatedWorkout);
  };

  const finishWorkout = () => {
    const finishedWorkout = {
        ...currentWorkout,
        duration: Math.round((new Date() - new Date(currentWorkout.date)) / 60000) // Duration in minutes
    };
    const updatedWorkouts = [...workouts, finishedWorkout];
    setWorkouts(updatedWorkouts);
    localStorage.setItem('vytrix_workouts', JSON.stringify(updatedWorkouts));
    setCurrentWorkout(null);
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-4 sm:p-6 bg-bg min-h-screen">
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold text-white">Workout Logger</h1>
          <p className="text-lg text-muted">Log your training sessions and track progress.</p>
        </div>
        <div className="flex items-center gap-4">
          {!currentWorkout && !stravaConnected && (
            <button
              onClick={connectStrava}
              className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium bg-orange-600 text-white hover:bg-orange-700 h-11 px-6"
            >
              <Flame className="w-5 h-5 mr-2" />
              Connect to Strava
            </button>
          )}
          <button
            onClick={() => currentWorkout ? setCurrentWorkout(null) : setShowTemplates(!showTemplates)}
            className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium bg-accent text-black hover:bg-accent/80 h-11 px-6"
          >
            {currentWorkout || showTemplates ? <X className="w-5 h-5 mr-2" /> : <Plus className="w-5 h-5 mr-2" />}
            {currentWorkout ? 'Cancel' : showTemplates ? 'Cancel' : 'Start Workout'}
          </button>
        </div>
      </header>

      <main>
        {showTemplates && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8 animate-fade-in">
            {workoutTemplates.map(t => <WorkoutTemplateCard key={t.name} template={t} onSelect={startWorkout} />)}
          </div>
        )}

        {currentWorkout && <ActiveWorkout workout={currentWorkout} onUpdate={updateSet} onFinish={finishWorkout} />}

        {!currentWorkout && workouts.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-white mb-4">Recent Workouts</h2>
            <div className="space-y-4">
                {workouts.slice(0,5).map(workout => (
                    <div key={workout.id} className="bg-card p-5 rounded-lg flex items-center justify-between">
                        <div>
                            <p className="font-bold text-white">{workout.name}</p>
                            <p className="text-sm text-muted">
                                {new Date(workout.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })} &bull; {workout.duration} mins
                            </p>
                        </div>
                        <Dumbbell className="w-6 h-6 text-muted" />
                    </div>
                ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
