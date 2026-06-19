import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import AddTaskPage from './pages/AddTaskPage';

function App() {
  const [user, setUser] = useState(null);
  const [currentView, setCurrentView] = useState('dashboard'); // 'dashboard' or 'add-task'
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // Check login state on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const savedToken = localStorage.getItem('token');
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  // Update theme class on HTML element
  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark-theme');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark-theme');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const handleAuthSuccess = (userData) => {
    localStorage.setItem('user', JSON.stringify({ email: userData.email, id: userData.id }));
    localStorage.setItem('token', userData.token);
    setUser(userData);
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
    setCurrentView('dashboard');
  };

  const toggleDarkMode = () => {
    setIsDarkMode(prev => !prev);
  };

  return (
    <div className="app-container">
      <Navbar 
        user={user} 
        logout={handleLogout} 
        isDarkMode={isDarkMode} 
        toggleDarkMode={toggleDarkMode} 
      />
      
      {!user ? (
        <AuthPage onAuthSuccess={handleAuthSuccess} />
      ) : (
        <>
          {currentView === 'dashboard' && (
            <DashboardPage 
              onNavigateToAddTask={() => setCurrentView('add-task')} 
            />
          )}
          {currentView === 'add-task' && (
            <AddTaskPage 
              onTaskAdded={() => setCurrentView('dashboard')} 
              onCancel={() => setCurrentView('dashboard')} 
            />
          )}
        </>
      )}
    </div>
  );
}

export default App;
