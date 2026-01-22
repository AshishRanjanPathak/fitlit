import { useState, useEffect } from 'react';
import { Plus, Search, X, Utensils, Zap, Drumstick, Apple, Fish } from 'lucide-react';

const API_KEY = process.env.REACT_APP_NUTRITION_API_KEY;
const API_URL = `https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${API_KEY}`;

// Custom hook for managing meals, with a focus on a clean and organized API
function useMeals() {
  const [meals, setMeals] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem('vytrix_meals');
    if (saved) {
      setMeals(JSON.parse(saved));
    } else {
      // A more realistic and visually appealing set of demo meals
      const demoMeals = [
        {
          id: '1',
          name: 'Oatmeal with Berries',
          time: '08:30',
          calories: 350,
          protein: 12,
          carbs: 65,
          fats: 8,
          type: 'breakfast',
        },
        {
          id: '2',
          name: 'Grilled Chicken Salad',
          time: '13:00',
          calories: 450,
          protein: 45,
          carbs: 35,
          fats: 18,
          type: 'lunch',
        },
        {
          id: '3',
          name: 'Protein Shake',
          time: '16:00',
          calories: 250,
          protein: 30,
          carbs: 25,
          fats: 5,
          type: 'snack',
        },
      ];
      setMeals(demoMeals);
      localStorage.setItem('vytrix_meals', JSON.stringify(demoMeals));
    }
  }, []);

  const addMeal = (meal) => {
    const newMeals = [...meals, meal];
    setMeals(newMeals);
    localStorage.setItem('vytrix_meals', JSON.stringify(newMeals));
  };

  const deleteMeal = (id) => {
    const newMeals = meals.filter((m) => m.id !== id);
    setMeals(newMeals);
    localStorage.setItem('vytrix_meals', JSON.stringify(newMeals));
  };

  return { meals, addMeal, deleteMeal };
}

// A custom component for displaying summary metrics, with a focus on a clean and organized design
function SummaryMetric({ label, value, target, unit }) {
  const percentage = target > 0 ? (value / target) * 100 : 0;

  return (
    <div className="bg-card p-6 rounded-lg">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-white">{label}</h3>
        <span className="text-sm font-medium text-muted">{unit}</span>
      </div>
      <div className="flex items-baseline">
        <span className="text-4xl font-bold text-white">{value}</span>
        <span className="text-lg text-muted">/{target}</span>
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

// A custom component for the meal list, with a focus on a clean and organized design
function MealList({ meals, onDeleteMeal }) {
  const mealTypes = ['breakfast', 'lunch', 'dinner', 'snack'];

  return (
    <div className="space-y-8">
      {mealTypes.map((mealType) => {
        const typeMeals = meals.filter((m) => m.type === mealType);
        if (typeMeals.length === 0) return null;

        return (
          <div key={mealType}>
            <h3 className="text-xl font-semibold mb-4 text-white capitalize">{mealType}</h3>
            <ul className="space-y-4">
              {typeMeals.map((meal) => (
                <MealItem key={meal.id} meal={meal} onDelete={onDeleteMeal} />
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

// A custom component for individual meal items, with a focus on a clean and organized design
function MealItem({ meal, onDelete }) {
  const mealIcons = {
    breakfast: <Utensils className="w-6 h-6 text-accent" />,
    lunch: <Drumstick className="w-6 h-6 text-accent" />,
    dinner: <Fish className="w-6 h-6 text-accent" />,
    snack: <Apple className="w-6 h-6 text-accent" />,
  };

  return (
    <li className="flex items-center justify-between bg-card p-4 rounded-lg">
      <div className="flex items-center">
        <div className="w-12 h-12 flex items-center justify-center bg-accent/10 rounded-full mr-4">
          {mealIcons[meal.type] || <Zap className="w-6 h-6 text-accent" />}
        </div>
        <div>
          <p className="font-semibold text-white">{meal.name}</p>
          <p className="text-sm text-muted">
            {meal.calories} cal &bull; P: {meal.protein}g &bull; C: {meal.carbs}g &bull; F: {meal.fats}g
          </p>
        </div>
      </div>
      <div className="flex items-center">
        <span className="text-lg font-semibold text-white mr-4">{meal.time}</span>
        <button
          onClick={() => onDelete(meal.id)}
          className="p-2 rounded-full hover:bg-accent/20 text-muted hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </li>
  );
}

// The main NutritionTracker component, with a focus on a clean and organized layout
export function NutritionTracker({ userProfile }) {
  const { meals, addMeal, deleteMeal } = useMeals();
  const [showAddMeal, setShowAddMeal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (query) => {
    if (!query) {
      setSearchResults([]);
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}&query=${query}`);
      const data = await response.json();
      setSearchResults(data.foods || []);
    } catch (error) {
      console.error('Error fetching nutrition data:', error);
    }
    setLoading(false);
  };

  const addFoodToMeal = (food) => {
    const newMeal = {
      id: Date.now().toString(),
      name: food.description,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
      calories: food.foodNutrients.find(n => n.nutrientName === 'Energy')?.value || 0,
      protein: food.foodNutrients.find(n => n.nutrientName === 'Protein')?.value || 0,
      carbs: food.foodNutrients.find(n => n.nutrientName === 'Carbohydrate, by difference')?.value || 0,
      fats: food.foodNutrients.find(n => n.nutrientName === 'Total lipid (fat)')?.value || 0,
      type: 'snack', // Default to snack, but could be improved with a type selector
    };
    addMeal(newMeal);
    setSearchQuery('');
    setSearchResults([]);
  };

  const totals = meals.reduce(
    (acc, meal) => ({
      calories: acc.calories + meal.calories,
      protein: acc.protein + meal.protein,
      carbs: acc.carbs + meal.carbs,
      fats: acc.fats + meal.fats,
    }),
    { calories: 0, protein: 0, carbs: 0, fats: 0 }
  );

  if (!userProfile) {
    return (
      <div className="w-full max-w-6xl mx-auto p-4 sm:p-6 bg-bg min-h-screen">
        <div>Loading...</div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto p-4 sm:p-6 bg-bg min-h-screen">
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold text-white">Nutrition</h1>
          <p className="text-lg text-muted">Your daily nutrition dashboard.</p>
        </div>
        <button
          onClick={() => setShowAddMeal(!showAddMeal)}
          className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-accent text-black hover:bg-accent/80 h-11 px-6"
        >
          {showAddMeal ? <X className="w-5 h-5 mr-2" /> : <Plus className="w-5 h-5 mr-2" />}
          {showAddMeal ? 'Cancel' : 'Add Meal'}
        </button>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {showAddMeal && (
            <div className="mb-8 p-6 bg-card rounded-lg">
              <h3 className="text-xl font-semibold mb-4 text-white">Add a Meal</h3>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search for a food..."
                  className="w-full pl-12 pr-4 py-3 bg-accent/10 border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    handleSearch(e.target.value);
                  }}
                />
                {loading && <div className="absolute right-4 top-1/2 -translate-y-1/2 text-muted">Loading...</div>}
              </div>
              {searchResults.length > 0 && (
                <div className="mt-4 bg-card border border-accent/20 rounded-lg">
                  <ul className="divide-y divide-accent/10">
                    {searchResults.map(food => (
                      <li key={food.fdcId}>
                        <button
                          onClick={() => addFoodToMeal(food)}
                          className="w-full text-left p-4 hover:bg-accent/10 transition-colors"
                        >
                          <p className="font-semibold text-white">{food.description}</p>
                          <p className="text-sm text-muted">
                            {food.foodNutrients.find(n => n.nutrientName === 'Energy')?.value || 0} kcal per 100g
                          </p>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <MealList meals={meals} onDeleteMeal={deleteMeal} />
        </div>

        <aside className="lg:col-span-1 space-y-8">
          <SummaryMetric label="Calories" value={totals.calories} target={userProfile.macros.calories} unit="kcal" />
          <SummaryMetric label="Protein" value={totals.protein} target={userProfile.macros.protein} unit="g" />
          <SummaryMetric label="Carbs" value={totals.carbs} target={userProfile.macros.carbs} unit="g" />
          <SummaryMetric label="Fats" value={totals.fats} target={userProfile.macros.fats} unit="g" />
        </aside>
      </main>
    </div>
  );
}
