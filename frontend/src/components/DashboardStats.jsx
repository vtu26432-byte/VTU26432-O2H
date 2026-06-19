import React from 'react';
import { Briefcase, Clock, Activity, CheckCircle2 } from 'lucide-react';

const DashboardStats = ({ stats }) => {
  const { total = 0, pending = 0, inProgress = 0, completed = 0 } = stats || {};

  return (
    <div className="stats-grid">
      <div className="stat-card glass-panel">
        <div className="stat-info">
          <h3>Total Tasks</h3>
          <p>{total}</p>
        </div>
        <div className="stat-icon icon-total">
          <Briefcase size={24} />
        </div>
      </div>

      <div className="stat-card glass-panel">
        <div className="stat-info">
          <h3>Pending</h3>
          <p>{pending}</p>
        </div>
        <div className="stat-icon icon-pending">
          <Clock size={24} />
        </div>
      </div>

      <div className="stat-card glass-panel">
        <div className="stat-info">
          <h3>In Progress</h3>
          <p>{inProgress}</p>
        </div>
        <div className="stat-icon icon-progress">
          <Activity size={24} />
        </div>
      </div>

      <div className="stat-card glass-panel">
        <div className="stat-info">
          <h3>Completed</h3>
          <p>{completed}</p>
        </div>
        <div className="stat-icon icon-completed">
          <CheckCircle2 size={24} />
        </div>
      </div>
    </div>
  );
};

export default DashboardStats;
