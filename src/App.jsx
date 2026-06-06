import React, { useState, useEffect } from 'react';
import { Camera, Settings, BookOpen, ChefHat, Sparkles, Wifi, Battery, Home, Leaf, Trophy, RefreshCcw, Info } from 'lucide-react';
import CameraScanner from './components/CameraScanner';
import IngredientList from './components/IngredientList';
import RecipeSuggestions from './components/RecipeSuggestions';
import SettingsPanel from './components/SettingsPanel';
import { analyzeIngredients, suggestRecipes } from './utils/gemini';

export default function App() {
  // Navigation & Screens
  const [activeTab, setActiveTab] = useState('home'); // home, scan, pantry, recipes
  const [showSettings, setShowSettings] = useState(false);

  // App Settings State (restored from localStorage)
  const [apiKey, setApiKey] = useState(() => {
    return localStorage.getItem('zero_waste_chef_gemini_key') || '';
  });
  const [isMockMode, setIsMockMode] = useState(() => {
    const saved = localStorage.getItem('zero_waste_chef_mock_mode');
    return saved !== null ? JSON.parse(saved) : true;
  });

  // App Data State
  const [ingredients, setIngredients] = useState(() => {
    const saved = localStorage.getItem('zero_waste_chef_ingredients');
    return saved ? JSON.parse(saved) : [];
  });
  const [recipes, setRecipes] = useState(() => {
    const saved = localStorage.getItem('zero_waste_chef_recipes');
    return saved ? JSON.parse(saved) : [];
  });

  // UI Processing State
  const [isScanning, setIsScanning] = useState(false);
  const [isGeneratingRecipes, setIsGeneratingRecipes] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [timeStr, setTimeStr] = useState('12:00');

  // Simulated sustainability dashboard stats (saved/mocked)
  const [stats, setStats] = useState({
    kgSaved: 8.4,
    mealsCreated: 12,
    co2Offset: 21.0
  });

  // Clock tick for Android UI Simulator status bar
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      let hours = now.getHours();
      let minutes = now.getMinutes();
      hours = hours < 10 ? '0' + hours : hours;
      minutes = minutes < 10 ? '0' + minutes : minutes;
      setTimeStr(`${hours}:${minutes}`);
    };
    updateTime();
    const timer = setInterval(updateTime, 60000);
    return () => clearInterval(timer);
  }, []);

  // Persist state changes
  useEffect(() => {
    localStorage.setItem('zero_waste_chef_ingredients', JSON.stringify(ingredients));
  }, [ingredients]);

  useEffect(() => {
    localStorage.setItem('zero_waste_chef_recipes', JSON.stringify(recipes));
  }, [recipes]);

  // Actions
  const handleScanImage = async (base64Img) => {
    setIsScanning(true);
    setErrorMsg('');
    try {
      const detected = await analyzeIngredients(base64Img, isMockMode ? '' : apiKey);
      setIngredients(detected);
      // Automatically switch to pantry view to review the detected ingredients
      setActiveTab('pantry');
      // Increment stats slightly to reflect interaction
      setStats(prev => ({
        ...prev,
        kgSaved: parseFloat((prev.kgSaved + 0.4).toFixed(1))
      }));
    } catch (err) {
      setErrorMsg(err.message || 'Scanning failed. Please check your credentials or network connection.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleGenerateRecipes = async () => {
    if (ingredients.length === 0) return;
    setIsGeneratingRecipes(true);
    setErrorMsg('');
    try {
      const generated = await suggestRecipes(ingredients, isMockMode ? '' : apiKey);
      setRecipes(generated);
      setActiveTab('recipes');
      setStats(prev => ({
        ...prev,
        mealsCreated: prev.mealsCreated + generated.length,
        co2Offset: parseFloat((prev.co2Offset + 1.8).toFixed(1))
      }));
    } catch (err) {
      setErrorMsg(err.message || 'Failed to suggest recipes. Check your connection or API Key.');
    } finally {
      setIsGeneratingRecipes(false);
    }
  };

  const clearAppData = () => {
    setIngredients([]);
    setRecipes([]);
    setErrorMsg('');
    localStorage.removeItem('zero_waste_chef_ingredients');
    localStorage.removeItem('zero_waste_chef_recipes');
  };

  return (
    <div className="app-container">
      {/* Android Style Status Bar */}
      <div className="status-bar">
        <span>{timeStr}</span>
        <div className="status-right">
          <Wifi size={14} />
          <Battery size={16} style={{ transform: 'rotate(90deg)' }} />
        </div>
      </div>

      {/* App Action Bar Header */}
      <header className="app-header">
        <div className="app-title-wrapper">
          <span className="app-logo">🥑</span>
          <span className="app-title-text">ZeroWaste Chef</span>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          {isMockMode && (
            <span className="badge badge-primary" style={{ height: '24px', alignSelf: 'center', fontSize: '10px' }}>
              DEMO
            </span>
          )}
          <button 
            className="app-header-action"
            onClick={() => setShowSettings(!showSettings)}
            aria-label="Settings"
          >
            <Settings size={20} style={{ color: showSettings ? 'hsl(var(--primary))' : 'inherit' }} />
          </button>
        </div>
      </header>

      {/* Main Screen Content */}
      <main className="screen-content">
        {errorMsg && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid hsl(var(--danger))',
            color: 'hsl(var(--danger))',
            padding: '12px 16px',
            borderRadius: '16px',
            marginBottom: '16px',
            fontSize: '13px',
            animation: 'slideIn 0.3s ease-out'
          }}>
            {errorMsg}
          </div>
        )}

        {/* Global Settings overlay */}
        {showSettings && (
          <SettingsPanel
            apiKey={apiKey}
            setApiKey={setApiKey}
            isMockMode={isMockMode}
            setIsMockMode={setIsMockMode}
            onClose={() => setShowSettings(false)}
          />
        )}

        {/* Dynamic Tab Screens */}
        
        {/* TAB 1: Dashboard Home */}
        {activeTab === 'home' && !showSettings && (
          <div style={{ animation: 'slideIn 0.35s ease-out' }}>
            <div className="glass-card" style={{
              background: 'linear-gradient(135deg, rgba(var(--primary-rgb), 0.1), rgba(var(--accent-cyan-rgb), 0.1))',
              border: '1px solid rgba(var(--primary-rgb), 0.2)',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <div style={{ position: 'absolute', top: '-20px', right: '-20px', fontSize: '100px', opacity: 0.1 }}>🥑</div>
              <h2 className="screen-title" style={{ fontSize: '26px', marginBottom: '4px' }}>Welcome Chef!</h2>
              <p style={{ fontSize: '13px', color: 'hsl(var(--text-secondary))', marginBottom: '16px' }}>
                Reducing kitchen waste, one meal at a time.
              </p>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', marginTop: '16px' }}>
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '10px', borderRadius: '12px', flex: 1, textAlign: 'center' }}>
                  <Trophy size={18} style={{ color: 'hsl(var(--primary))', marginBottom: '4px' }} />
                  <div style={{ fontSize: '18px', fontWeight: 800 }}>{stats.kgSaved}kg</div>
                  <div style={{ fontSize: '10px', color: 'hsl(var(--text-tertiary))' }}>Food Saved</div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '10px', borderRadius: '12px', flex: 1, textAlign: 'center' }}>
                  <ChefHat size={18} style={{ color: 'hsl(var(--accent-purple))', marginBottom: '4px' }} />
                  <div style={{ fontSize: '18px', fontWeight: 800 }}>{stats.mealsCreated}</div>
                  <div style={{ fontSize: '10px', color: 'hsl(var(--text-tertiary))' }}>Recipes Made</div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '10px', borderRadius: '12px', flex: 1, textAlign: 'center' }}>
                  <Leaf size={18} style={{ color: 'hsl(var(--accent-cyan))', marginBottom: '4px' }} />
                  <div style={{ fontSize: '18px', fontWeight: 800 }}>{stats.co2Offset}kg</div>
                  <div style={{ fontSize: '10px', color: 'hsl(var(--text-tertiary))' }}>CO₂ Reduced</div>
                </div>
              </div>
            </div>

            {/* Quick Action Scan Trigger */}
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <h4 style={{ fontFamily: 'var(--font-title)', fontWeight: 700, fontSize: '16px' }}>Scan Pantry</h4>
              <p style={{ fontSize: '13px', color: 'hsl(var(--text-secondary))' }}>
                Take a quick picture of your ingredients. Gemini AI will extract item names and generate customized recipes.
              </p>
              <button 
                onClick={() => setActiveTab('scan')} 
                className="btn-primary"
                style={{ marginTop: '8px' }}
              >
                <Camera size={18} /> Open Scanner
              </button>
            </div>

            {/* Tip card */}
            <div className="glass-card" style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <Info size={20} style={{ color: 'hsl(var(--accent-cyan))', flexShrink: 0, marginTop: '2px' }} />
              <div>
                <h5 style={{ fontFamily: 'var(--font-title)', fontWeight: 700, fontSize: '14px', marginBottom: '4px' }}>
                  Zero-Waste Tip of the Day
                </h5>
                <p style={{ fontSize: '12px', color: 'hsl(var(--text-secondary))', lineHeight: '1.4' }}>
                  Store your herbs (like basil, parsley, and cilantro) standing up in a glass of water in the fridge, just like cut flowers. They will stay fresh twice as long!
                </p>
              </div>
            </div>

            {/* App state overview if items exist */}
            {ingredients.length > 0 && (
              <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h5 style={{ fontFamily: 'var(--font-title)', fontWeight: 700, fontSize: '14px' }}>Active Session</h5>
                  <p style={{ fontSize: '12px', color: 'hsl(var(--text-secondary))' }}>
                    {ingredients.length} items loaded in pantry.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button 
                    onClick={clearAppData} 
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'hsl(var(--danger))',
                      fontSize: '12px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <RefreshCcw size={12} /> Clear
                  </button>
                  <button 
                    onClick={() => setActiveTab('pantry')}
                    className="btn-primary" 
                    style={{ width: 'auto', padding: '6px 12px', borderRadius: '8px', fontSize: '12px' }}
                  >
                    View
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Scan page */}
        {activeTab === 'scan' && !showSettings && (
          <CameraScanner 
            onScan={handleScanImage} 
            isScanning={isScanning} 
            isMockMode={isMockMode} 
          />
        )}

        {/* TAB 3: Pantry list page */}
        {activeTab === 'pantry' && !showSettings && (
          <IngredientList 
            ingredients={ingredients} 
            setIngredients={setIngredients} 
            onGenerateRecipes={handleGenerateRecipes}
            isMockMode={isMockMode}
            isGeneratingRecipes={isGeneratingRecipes}
          />
        )}

        {/* TAB 4: Recipes suggestion page */}
        {activeTab === 'recipes' && !showSettings && (
          <RecipeSuggestions 
            recipes={recipes} 
            isGenerating={isGeneratingRecipes} 
          />
        )}
      </main>

      {/* Android Mobile Navigation Bar */}
      <nav className="bottom-nav">
        <button 
          onClick={() => { setActiveTab('home'); setShowSettings(false); }} 
          className={`nav-item ${activeTab === 'home' && !showSettings ? 'active' : ''}`}
        >
          <div className="nav-icon-wrapper">
            <Home size={20} />
          </div>
          <span className="nav-label">Home</span>
        </button>

        <button 
          onClick={() => { setActiveTab('scan'); setShowSettings(false); }} 
          className={`nav-item ${activeTab === 'scan' && !showSettings ? 'active' : ''}`}
        >
          <div className="nav-icon-wrapper">
            <Camera size={20} />
          </div>
          <span className="nav-label">Scan</span>
        </button>

        <button 
          onClick={() => { setActiveTab('pantry'); setShowSettings(false); }} 
          className={`nav-item ${activeTab === 'pantry' && !showSettings ? 'active' : ''}`}
        >
          <div className="nav-icon-wrapper">
            <ChefHat size={20} />
          </div>
          <span className="nav-label">Pantry</span>
        </button>

        <button 
          onClick={() => { setActiveTab('recipes'); setShowSettings(false); }} 
          className={`nav-item ${activeTab === 'recipes' && !showSettings ? 'active' : ''}`}
        >
          <div className="nav-icon-wrapper">
            <BookOpen size={20} />
          </div>
          <span className="nav-label">Recipes</span>
        </button>
      </nav>
    </div>
  );
}
