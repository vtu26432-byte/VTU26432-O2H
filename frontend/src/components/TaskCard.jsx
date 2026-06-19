import React from 'react';
import { Calendar, Trash2, CheckCircle } from 'lucide-react';

const TaskCard = ({ task, onUpdateStatus, onDelete }) => {
  const getStatusClass = (status) => {
    switch (status) {
      case 'Completed': return 'status-completed';
      case 'In Progress': return 'status-progress';
      default: return 'status-pending';
    }
  };

  const formatDate = (dateStr) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateStr).toLocaleDateString(undefined, options);
  };

  return (
    <div className="task-card glass-panel">
      <div className="task-header">
        <h4 className="task-title">{task.title}</h4>
        <span className={`status-badge ${getStatusClass(task.status)}`}>
          {task.status}
        </span>
      </div>

      <p className="task-desc">{task.description}</p>

      <div className="task-footer">
        <div className="task-date">
          <Calendar size={14} />
          <span>{formatDate(task.createdAt)}</span>
        </div>

        <div className="task-actions">
          {/* Status select dropdown */}
          <select
            value={task.status}
            onChange={(e) => onUpdateStatus(task.id, e.target.value)}
            className="status-select-inline"
            title="Update Status"
          >
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          {/* Quick complete button */}
          {task.status !== 'Completed' && (
            <button
              onClick={() => onUpdateStatus(task.id, 'Completed')}
              className="action-btn btn-complete"
              title="Mark as Completed"
            >
              <CheckCircle size={16} />
            </button>
          )}

          {/* Delete button */}
          <button
            onClick={() => onDelete(task.id)}
            className="action-btn btn-delete"
            title="Delete Task"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
