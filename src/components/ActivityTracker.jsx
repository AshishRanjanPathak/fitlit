import { useState, useEffect } from 'react';
import { Zap, TrendingUp, Plus } from 'lucide-react';

const GOOGLE_FIT_API_KEY = process.env.REACT_APP_GOOGLE_FIT_API_KEY;
const GOOGLE_FIT_CLIENT_ID = process.env.REACT_APP_GOOGLE_FIT_API_KEY; // The API key is the same as the client ID

function useGoogleFit() {
  const [googleFitConnected, setGoogleFitConnected] = useState(false);
  const [todaySteps, setTodaySteps] = useState(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.substring(1));
    const accessToken = params.get('access_token');

    if (accessToken) {
      setGoogleFitConnected(true);
      fetchGoogleFitData(accessToken);
    } else {
      // Handle case where user is not connected to Google Fit
    }
  }, []);

  const connectGoogleFit = () => {
    const oauth2Endpoint = 'https://accounts.google.com/o/oauth2/v2/auth';
    const params = {
      client_id: GOOGLE_FIT_CLIENT_ID,
      redirect_uri: window.location.origin,
      response_type: 'token',
      scope: 'https://www.googleapis.com/auth/fitness.activity.read',
      include_granted_scopes: 'true',
      state: 'pass-through value',
    };
    const url = `${oauth2Endpoint}?${new URLSearchParams(params)}`;
    window.location.href = url;
  };

  const fetchGoogleFitData = async (accessToken) => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startTimeMillis = startOfToday.getTime();
    const endTimeMillis = now.getTime();

    try {
      const response = await fetch('https://www.googleapis.com/fitness/v1/users/me/dataset:aggregate', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          aggregateBy: [{
            dataTypeName: 'com.google.step_count.delta',
            dataSourceId: 'derived:com.google.step_count.delta:com.google.android.gms:estimated_steps'
          }],
          bucketByTime: { durationMillis: 86400000 },
          startTimeMillis,
          endTimeMillis,
        }),
      });

      const data = await response.json();
      const todayBucket = data.bucket[0];
      const steps = todayBucket.dataset[0].point[0]?.value[0]?.intVal || 0;
      setTodaySteps(steps);
    } catch (error) {
      console.error('Error fetching Google Fit data:', error);
    }
  };

  return { googleFitConnected, todaySteps, connectGoogleFit };
}

function SummaryCard({ icon, label, value, goal, unit }) {
    const percentage = goal > 0 ? (value / goal) * 100 : 0;
  
    return (
      <div className="bg-card p-6 rounded-lg">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-white">{label}</h3>
          {icon}
        </div>
        <div className="flex items-baseline">
          <span className="text-4xl font-bold text-white">{value.toLocaleString()}</span>
          <span className="text-lg text-muted">/{goal.toLocaleString()}</span>
        </div>
        <div className="w-full bg-accent/20 rounded-full h-2 mt-4">
          <div
            className="bg-accent h-2 rounded-full"
            style={{ width: `${Math.min(percentage, 100)}%` }}
          ></div>
        </div>
      </div>
    );
  }
  

function WeeklyChart({ activities }) {
  const today = new Date().toLocaleDateString('en-US', { weekday: 'short' });

  return (
    <div className="bg-card p-6 rounded-lg">
      <h3 className="text-lg font-medium text-white mb-4">Weekly Progress</h3>
      <div className="flex justify-between items-end h-40">
        {activities.map((day) => {
          const percentage = (day.steps / 10000) * 100;
          const dayName = new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' });

          return (
            <div key={day.date} className="flex flex-col items-center w-1/7">
              <div
                className="w-8 bg-accent/20 rounded-t-lg transition-all duration-500"
                style={{ height: `${Math.min(percentage, 100)}%` }}
              ></div>
              <span className={`mt-2 text-sm font-medium ${dayName === today ? 'text-accent' : 'text-muted'}`}>
                {dayName}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ActivityTracker() {
  const { googleFitConnected, todaySteps, connectGoogleFit } = useGoogleFit();
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    const demoActivities = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      demoActivities.push({
        date: date.toISOString().split('T')[0],
        steps: Math.floor(Math.random() * 8000) + 2000,
      });
    }
    setActivities(demoActivities);
  }, []);

  const weeklyAverage = activities.length > 0
    ? Math.round(
        activities.reduce((sum, day) => sum + day.steps, 0) / activities.length
      )
    : 0;

  return (
    <div className="w-full max-w-6xl mx-auto p-4 sm:p-6 bg-bg min-h-screen">
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold text-white">Activity</h1>
          <p className="text-lg text-muted">Your daily activity and progress.</p>
        </div>
        {!googleFitConnected && (
          <button
            onClick={connectGoogleFit}
            className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-accent text-black hover:bg-accent/80 h-11 px-6"
          >
            <Zap className="w-5 h-5 mr-2" />
            Connect to Google Fit
          </button>
        )}
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <WeeklyChart activities={activities} />
        </div>

        <aside className="lg:col-span-1 space-y-8">
          <SummaryCard 
            icon={<Zap className="w-6 h-6 text-accent" />} 
            label="Steps Today" 
            value={todaySteps} 
            goal={10000} 
            unit="steps" 
          />
          <SummaryCard 
            icon={<TrendingUp className="w-6 h-6 text-accent" />} 
            label="Weekly Average" 
            value={weeklyAverage} 
            goal={10000} 
            unit="steps" 
          />
        </aside>
      </main>
    </div>
  );
}
