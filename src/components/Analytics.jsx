import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function Analytics({ userProfile }) {
  const weightData = [
    { week: 'Week 1', weight: 75.0 },
    { week: 'Week 2', weight: 75.5 },
    { week: 'Week 3', weight: 76.0 },
    { week: 'Week 4', weight: 76.8 },
  ];

  const macroData = [
    { day: 'Mon', protein: 165, carbs: 340, fats: 85 },
    { day: 'Tue', protein: 158, carbs: 360, fats: 78 },
    { day: 'Wed', protein: 170, carbs: 335, fats: 82 },
    { day: 'Thu', protein: 162, carbs: 355, fats: 80 },
    { day: 'Fri', protein: 168, carbs: 345, fats: 88 },
    { day: 'Sat', protein: 155, carbs: 380, fats: 75 },
    { day: 'Sun', protein: 160, carbs: 350, fats: 83 },
  ];

  const exerciseProgress = [
    { name: 'Bench Press', week1: 80, week4: 85, change: '+6.3%' },
    { name: 'Squat', week1: 100, week4: 110, change: '+10%' },
    { name: 'Deadlift', week1: 120, week4: 127.5, change: '+6.3%' },
    { name: 'Overhead Press', week1: 50, week4: 55, change: '+10%' },
  ];

  return (
    <div className="max-w-6xl">
      <div className="mb-8">
        <h1 className="text-4xl text-white mb-1">Trends</h1>
        <p className="text-muted">Your progress over time</p>
      </div>

      {/* Insights */}
      <div className="bg-card rounded-xxl p-8 mb-6">
        <h3 className="text-white mb-4">Insights</h3>
        <div className="space-y-3">
          <InsightCard text="You've hit your protein target 6/7 days this week" />
          <InsightCard text="Your bench press strength increased by 8% this month" />
          <InsightCard text="Averaging 2,850 cal/day - right on track for your bulk" />
        </div>
      </div>

      {/* Weight Trend */}
      <div className="bg-card rounded-xxl p-8 mb-6">
        <h3 className="text-white mb-6">Weight Trend</h3>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={weightData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
            <XAxis dataKey="week" stroke="#888" style={{ fontSize: '14px' }} />
            <YAxis stroke="#888" style={{ fontSize: '14px' }} domain={[74, 78]} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#111',
                border: '1px solid #333',
                borderRadius: '12px',
                padding: '12px',
                color: '#fff',
              }}
            />
            <Line
              type="monotone"
              dataKey="weight"
              stroke="#aaff00"
              strokeWidth={3}
              dot={{ fill: '#aaff00', r: 5 }}
              name="Weight (kg)"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Macro Consistency */}
      <div className="bg-card rounded-xxl p-8 mb-6">
        <h3 className="text-white mb-6">Macro Consistency</h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={macroData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
            <XAxis dataKey="day" stroke="#888" style={{ fontSize: '14px' }} />
            <YAxis stroke="#888" style={{ fontSize: '14px' }} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#111',
                border: '1px solid #333',
                borderRadius: '12px',
                padding: '12px',
                color: '#fff',
              }}
            />
            <Bar dataKey="protein" fill="#aaff00" name="Protein (g)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="carbs" fill="#444" name="Carbs (g)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="fats" fill="#666" name="Fats (g)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Exercise Progress */}
      <div className="bg-card rounded-xxl p-8">
        <h3 className="text-white mb-6">Strength Progress</h3>
        <div className="space-y-4">
          {exerciseProgress.map((exercise) => (
            <div key={exercise.name} className="flex items-center justify-between p-4 rounded-xl bg-accent/10">
              <div className="flex-1">
                <div className="text-white mb-2">{exercise.name}</div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-muted">Week 1: {exercise.week1}kg</span>
                  <div className="flex-1 h-1.5 bg-accent/20 rounded-full overflow-hidden max-w-xs">
                    <div className="h-full bg-accent rounded-full w-full" />
                  </div>
                  <span className="text-sm text-white">Week 4: {exercise.week4}kg</span>
                </div>
              </div>
              <div className="ml-6 px-3 py-1 rounded-full bg-accent/20 text-accent text-sm">
                {exercise.change}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function InsightCard({ text }) {
  return (
    <div className="p-4 rounded-xl bg-accent/10 text-white text-sm">
      {text}
    </div>
  );
}
