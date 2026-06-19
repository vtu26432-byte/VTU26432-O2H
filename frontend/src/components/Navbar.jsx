import React from 'react';
import { Sun, Moon, LogOut, FolderGit2, User } from 'lucide-react';

const Navbar = ({ user, logout, isDarkMode, toggleDarkMode }) => {
  return (
    <nav className="navbar glass-panel">
      <div className="nav-brand">
        <FolderGit2 size={28} />
        <span>o2h TaskPortal</span>
      </div>

      <div className="nav-actions">
        <button 
          onClick={toggleDarkMode} 
          className="theme-toggle-btn"
          aria-label="Toggle Dark Mode"
          title="Toggle Dark Mode"
        >
          {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {user && (
          <>
            <div className="nav-user">
              <User size={16} />
              <span>{user.email}</span>
            </div>
            <button onClick={logout} className="logout-btn">
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
