import { useState, useEffect } from 'react';
import { ActivityRings } from './ActivityRings';

export function Dashboard({ userProfile }) {
  const [todayData, setTodayData] = useState({
    caloriesConsumed: 0,
    protein: 0,
    carbs: 0,
    fats: 0,
    steps: 0,
    workoutsCompleted: 0,
    streak: 0,
  });

  useEffect(() => {
    const saved = localStorage.getItem('vytrix_today');
    if (saved) {
      setTodayData(JSON.parse(saved));
    } else {
      const defaultData = {
        caloriesConsumed: 2100,
        protein: 145,
        carbs: 230,
        fats: 65,
        steps: 8234,
        workoutsCompleted: 1,
        streak: 7,
      };
      setTodayData(defaultData);
      localStorage.setItem('vytrix_today', JSON.stringify(defaultData));
    }
  }, []);

  if (!userProfile) {
    return <div>Loading profile...</div>; // Or some other loading state
  }


  const moveProgress = (todayData.caloriesConsumed / userProfile.macros.calories) * 100;
  const exerciseProgress = (todayData.workoutsCompleted / 1) * 100;
  const standProgress = (todayData.steps / 10000) * 100;

  return (
    <div className="max-w-7xl">
      <div className="mb-8">
        <h1 className="text-4xl text-white mb-1">Summary</h1>
        <p className="text-muted">Sunday, December 28</p>
      </div>

      {/* Activity Rings */}
      <div className="bg-card rounded-xxl border border-accent/20 p-8 mb-6">
        <div className="flex items-start justify-between">
          <div>
            <ActivityRings
              moveProgress={moveProgress}
              exerciseProgress={exerciseProgress}
              standProgress={standProgress}
            />
          </div>
          <div className="flex-1 ml-16 grid grid-cols-3 gap-8">
            <RingDetail
              color="bg-accent"
              label="Move"
              value={`${todayData.caloriesConsumed} / ${userProfile.macros.calories}`}
              unit="KCAL"
            />
            <RingDetail
              color="bg-accent"
              label="Exercise"
              value={`${todayData.workoutsCompleted} / 1`}
              unit="WORKOUTS"
            />
            <RingDetail
              color="bg-accent"
              label="Stand"
              value={`${todayData.steps.toLocaleString()} / 10,000`}
              unit="STEPS"
            />
          </div>
        </div>
      </div>

      {/* Nutrition Overview */}
      <div className="grid grid-cols-3 gap-6 mb-6">
        <MacroCard
          label="Protein"
          current={todayData.protein}
          target={userProfile.macros.protein}
          color="bg-accent"
        />
        <MacroCard
          label="Carbs"
          current={todayData.carbs}
          target={userProfile.macros.carbs}
          color="bg-accent"
        />
        <MacroCard
          label="Fats"
          current={todayData.fats}
          target={userProfile.macros.fats}
          color="bg-accent"
        />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-card rounded-xxl border border-accent/20 p-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-white">Trends</h3>
            <span className="text-sm text-muted">Last 7 days</span>
          </div>
          <div className="space-y-4">
            <TrendRow label="Calories" value="2,750 avg" trend="+3%" positive />
            <TrendRow label="Protein" value="158g avg" trend="+5%" positive />
            <TrendRow label="Workouts" value="5 completed" trend="+1" positive />
          </div>
        </div>

        <div className="bg-card rounded-xxl border border-accent/20 p-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-white">Achievements</h3>
          </div>
          <div className="space-y-3">
            <Achievement
              emoji="🔥"
              title="7 Day Streak"
              description="Keep going!"
            />
            <Achievement
              emoji="💪"
              title="Protein Goal"
              description="Hit 6/7 days this week"
            />
            <Achievement
              emoji="📈"
              title="Strength Up"
              description="Bench press +8% this month"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function RingDetail({ color, label, value, unit }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <div className={`w-3 h-3 rounded-full ${color}`} />
        <span className="text-sm text-muted">{label}</span>
      </div>
      <div className="text-2xl text-white mb-1">{value}</div>
      <div className="text-xs text-muted/50">{unit}</div>
    </div>
  );
}

function MacroCard({ label, current, target, color }) {
  const percentage = (current / target) * 100;

  return (
    <div className="bg-card rounded-xxl border border-accent/20 p-6">
      <div className="flex items-center gap-2 mb-3">
        <div className={`w-2 h-2 rounded-full ${color}`} />
        <span className="text-sm text-muted">{label}</span>
      </div>
      <div className="text-3xl text-white mb-1">{current}g</div>
      <div className="text-sm text-muted/50 mb-4">of {target}g</div>
      <div className="w-full h-1.5 bg-accent/20 rounded-full overflow-hidden">
        <div
          className={`h-full ${color} rounded-full transition-all duration-500`}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
    </div>
  );
}

function TrendRow({ label, value, trend, positive }) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-muted">{label}</span>
      <div className="flex items-center gap-3">
        <span className="text-white">{value}</span>
        <span className={`text-sm ${positive ? 'text-accent' : 'text-red-500'}`}>
          {trend}
        </span>
      </div>
    </div>
  );
}

function Achievement({ emoji, title, description }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-accent/10">
      <div className="text-2xl">{emoji}</div>
      <div>
        <div className="text-sm text-white">{title}</div>
        <div className="text-xs text-muted">{description}</div>
      </div>
    </div>
  );
}
