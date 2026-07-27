import { useState } from 'react';
import { Brain, TrendingUp, IndianRupee, Package, Droplets, Thermometer, MapPin, Calendar, CloudLightning, Info, Calculator } from 'lucide-react';
import { predictPrice, predictDemand } from '../../api/farmerAPI';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import toast from 'react-hot-toast';

const VEGETABLES = ['Tomato', 'Potato', 'Onion', 'Cabbage', 'Carrot'];
const CITIES = ['Mumbai', 'Pune', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai'];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const CITY_COORDS = {
  'Mumbai': { lat: 19.0760, lon: 72.8777 },
  'Pune': { lat: 18.5204, lon: 73.8567 },
  'Delhi': { lat: 28.7041, lon: 77.1025 },
  'Bangalore': { lat: 12.9716, lon: 77.5946 },
  'Hyderabad': { lat: 17.3850, lon: 78.4867 },
  'Chennai': { lat: 13.0827, lon: 80.2707 }
};

const MLPredictions = () => {
  const [loading, setLoading] = useState(false);
  const [fetchingWeather, setFetchingWeather] = useState(false);
  const [formData, setFormData] = useState({
    vegetable: 'Tomato',
    city: 'Mumbai',
    temperature: 30,
    rainfall: 10,
    market_demand: 1200,
    seasonal_factor: 1.2,
    fuel_price: 100,
    day_of_week: 'Monday',
    date: new Date().toISOString().split('T')[0],
    yield: 100, // expected yield in kg
    cost: 1500  // estimated cost in ₹
  });

  const [results, setResults] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const fetchWeather = async () => {
    setFetchingWeather(true);
    try {
      const coords = CITY_COORDS[formData.city];
      const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&daily=temperature_2m_max,precipitation_sum&timezone=auto`);
      const data = await response.json();
      
      const temp = data.daily?.temperature_2m_max?.[0] || 30;
      const rain = data.daily?.precipitation_sum?.[0] || 0;
      
      setFormData(prev => ({
        ...prev,
        temperature: temp,
        rainfall: rain
      }));
      toast.success(`Weather fetched for ${formData.city}!`);
    } catch (err) {
      toast.error('Failed to fetch weather data. Using manual inputs.');
    } finally {
      setFetchingWeather(false);
    }
  };

  const handlePredict = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResults(null);
    try {
      const payload = {
        vegetable: formData.vegetable,
        city: formData.city,
        temperature: parseFloat(formData.temperature),
        rainfall: parseFloat(formData.rainfall),
        "market demand": parseFloat(formData.market_demand), 
        "seasonal factor": parseFloat(formData.seasonal_factor),
        "fuel price": parseFloat(formData.fuel_price),
        "day of week": formData.day_of_week,
        date: formData.date
      };

      const [priceRes, demandRes] = await Promise.all([
        predictPrice(payload),
        predictDemand(payload)
      ]);

      setResults({
        price: priceRes.data.data,
        demand: demandRes.data.data
      });
      toast.success('AI Predictions generated successfully!');
    } catch (error) {
      console.error(error);
      toast.error('Failed to generate predictions. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  // Calculations
  const predictedPrice = results?.price["predicted price"] || 0;
  const yieldKg = parseFloat(formData.yield) || 0;
  const cost = parseFloat(formData.cost) || 0;
  const totalRevenue = predictedPrice * yieldKg;
  const expectedProfit = totalRevenue - cost;

  const generateAdvice = () => {
    if (!results) return "";
    
    if (expectedProfit < 0) {
      return `⚠️ The current market conditions might lead to a loss of ₹${Math.abs(expectedProfit).toFixed(2)}. Consider holding your stock if it's non-perishable, or finding a closer market to reduce transport costs.`;
    }
    if (predictedPrice > 40) {
      return `🚀 Excellent market conditions! Prices are highly favorable. It's a great time to sell your produce immediately for maximum profit.`;
    }
    return `💡 Market prices are stable. Keep an eye on weather changes which could spike demand, but you should expect a reasonable return.`;
  };

  return (
    <div className="max-w-5xl mx-auto pb-12">
      <PageHeader 
        title="AI Market Insights" 
        subtitle="Predict optimal pricing and market demand for your crops using advanced machine learning."
      />

      <div className="grid lg:grid-cols-3 gap-8 mt-6">
        {/* Form Section */}
        <div className="lg:col-span-1 bg-surface p-6 rounded-2xl shadow-sm border border-border">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 bg-primary/10 text-primary rounded-xl">
              <Brain size={24} />
            </div>
            <h2 className="text-xl font-bold text-foreground">Market Variables</h2>
          </div>

          <form onSubmit={handlePredict} className="space-y-4">
            <Select
              label="Crop / Vegetable"
              name="vegetable"
              value={formData.vegetable}
              onChange={handleChange}
              options={VEGETABLES.map(v => ({ value: v, label: v }))}
              icon={Package}
            />

            <Select
              label="Target City"
              name="city"
              value={formData.city}
              onChange={handleChange}
              options={CITIES.map(c => ({ value: c, label: c }))}
              icon={MapPin}
            />

            <div className="flex items-end gap-2 mb-2">
              <div className="flex-1">
                <span className="text-sm font-medium text-foreground block mb-1">Weather Data</span>
                <p className="text-xs text-muted">Auto-fill based on city</p>
              </div>
              <Button 
                type="button" 
                variant="outline" 
                size="sm" 
                onClick={fetchWeather}
                loading={fetchingWeather}
                className="flex items-center gap-2"
              >
                <CloudLightning size={16} /> Fetch
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Temperature (°C)"
                type="number"
                name="temperature"
                value={formData.temperature}
                onChange={handleChange}
                icon={Thermometer}
                step="0.1"
                required
              />
              <Input
                label="Rainfall (mm)"
                type="number"
                name="rainfall"
                value={formData.rainfall}
                onChange={handleChange}
                icon={Droplets}
                step="0.1"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Fuel Price (₹)"
                type="number"
                name="fuel_price"
                value={formData.fuel_price}
                onChange={handleChange}
                step="0.1"
                required
              />
              <Input
                label="Seasonal Factor"
                type="number"
                name="seasonal_factor"
                value={formData.seasonal_factor}
                onChange={handleChange}
                step="0.1"
                required
              />
            </div>
            
            <Select
              label="Day of Week"
              name="day_of_week"
              value={formData.day_of_week}
              onChange={handleChange}
              options={DAYS.map(d => ({ value: d, label: d }))}
              icon={Calendar}
            />

            <Input
              label="Target Date"
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
            />

            <div className="pt-4 mt-4 border-t border-border">
              <h3 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
                <Calculator size={16} className="text-primary"/> Financial Estimator
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Yield (kg)"
                  type="number"
                  name="yield"
                  value={formData.yield}
                  onChange={handleChange}
                  required
                />
                <Input
                  label="Total Cost (₹)"
                  type="number"
                  name="cost"
                  value={formData.cost}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <Button 
              type="submit" 
              fullWidth 
              size="lg" 
              loading={loading}
              className="mt-6"
            >
              Generate AI Insights
            </Button>
          </form>
        </div>

        {/* Results Section */}
        <div className="lg:col-span-2 space-y-6">
          {!results && !loading && (
            <div className="h-full flex flex-col items-center justify-center p-12 bg-surface/50 border border-dashed border-border rounded-2xl text-center">
              <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-4">
                <Brain size={32} />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">Ready to Predict</h3>
              <p className="text-muted max-w-md">
                Enter your crop details and environmental factors on the left, then click generate to see AI-driven price and demand forecasts.
              </p>
            </div>
          )}

          {loading && (
            <div className="h-full flex flex-col items-center justify-center p-12 bg-surface rounded-2xl border border-border">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary/30 border-t-primary mb-4"></div>
              <p className="text-muted font-medium animate-pulse">Running machine learning models...</p>
            </div>
          )}

          {results && !loading && (
            <div className="space-y-6 flex flex-col h-full">
              <div className="grid sm:grid-cols-2 gap-6">
                {/* Price Card */}
                <div className="bg-gradient-to-br from-emerald-500/10 via-surface to-surface border border-emerald-500/20 rounded-2xl p-6 relative overflow-hidden flex flex-col">
                  <div className="absolute top-0 right-0 p-6 opacity-10">
                    <IndianRupee size={120} />
                  </div>
                  <div className="flex items-center gap-3 mb-6 relative z-10">
                    <div className="p-3 bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-xl">
                      <IndianRupee size={24} />
                    </div>
                    <h3 className="text-xl font-bold text-foreground">Price Forecast</h3>
                  </div>
                  
                  <div className="flex-1 relative z-10">
                    <div className="text-sm font-medium text-muted uppercase tracking-wider mb-2">Optimal Selling Price</div>
                    <div className="text-5xl font-black text-emerald-600 dark:text-emerald-400 mb-6">
                      ₹{predictedPrice.toFixed(2)}
                      <span className="text-lg font-medium text-muted ml-2">/ kg</span>
                    </div>
                    
                    <div className="space-y-3 bg-background/50 rounded-xl p-4 border border-border">
                      <div className="flex justify-between items-center">
                        <span className="text-muted">Minimum Expected</span>
                        <span className="font-bold text-foreground">₹{results.price.predicted_range?.min?.toFixed(2)}</span>
                      </div>
                      <div className="h-px bg-border w-full"></div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted">Maximum Expected</span>
                        <span className="font-bold text-foreground">₹{results.price.predicted_range?.max?.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Demand Card */}
                <div className="bg-gradient-to-br from-blue-500/10 via-surface to-surface border border-blue-500/20 rounded-2xl p-6 relative overflow-hidden flex flex-col">
                  <div className="absolute top-0 right-0 p-6 opacity-10">
                    <TrendingUp size={120} />
                  </div>
                  <div className="flex items-center gap-3 mb-6 relative z-10">
                    <div className="p-3 bg-blue-500/20 text-blue-600 dark:text-blue-400 rounded-xl">
                      <TrendingUp size={24} />
                    </div>
                    <h3 className="text-xl font-bold text-foreground">Market Demand</h3>
                  </div>
                  
                  <div className="flex-1 relative z-10">
                    <div className="text-sm font-medium text-muted uppercase tracking-wider mb-2">Estimated Buyers</div>
                    <div className="text-5xl font-black text-blue-600 dark:text-blue-400 mb-6">
                      {Math.round(results.demand.predicted_demand || 0).toLocaleString()}
                      <span className="text-lg font-medium text-muted ml-2">kg</span>
                    </div>
                    
                    <div className="space-y-3 bg-background/50 rounded-xl p-4 border border-border">
                      <div className="flex justify-between items-center">
                        <span className="text-muted">Minimum Volume</span>
                        <span className="font-bold text-foreground">{Math.round(results.demand.predicted_range?.min || 0).toLocaleString()} kg</span>
                      </div>
                      <div className="h-px bg-border w-full"></div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted">Maximum Volume</span>
                        <span className="font-bold text-foreground">{Math.round(results.demand.predicted_range?.max || 0).toLocaleString()} kg</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Revenue & Advice Section */}
              <div className="grid sm:grid-cols-2 gap-6 flex-1">
                <div className="bg-surface border border-border rounded-2xl p-6">
                  <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                    <Calculator size={20} className="text-primary"/> Financial Projections
                  </h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 bg-background/50 rounded-xl border border-border">
                      <span className="text-muted font-medium">Expected Revenue</span>
                      <span className="font-bold text-foreground text-lg">₹{totalRevenue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                    </div>
                    <div className={`flex justify-between items-center p-3 rounded-xl border ${expectedProfit >= 0 ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-600 dark:text-red-400'}`}>
                      <span className="font-medium">Estimated Profit</span>
                      <span className="font-bold text-xl">₹{expectedProfit.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6 flex flex-col justify-center">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-primary/20 text-primary rounded-lg shrink-0">
                      <Brain size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-primary mb-2">AI Actionable Advice</h4>
                      <p className="text-sm text-foreground/80 leading-relaxed">
                        {generateAdvice()}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MLPredictions;
