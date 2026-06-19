import React, { useState } from 'react';
import { taskService } from '../services/api';
import { Plus, ArrowLeft, AlertCircle } from 'lucide-react';

const AddTaskPage = ({ onTaskAdded, onCancel }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('Pending');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Field validation states
  const [titleTouched, setTitleTouched] = useState(false);
  const [descTouched, setDescTouched] = useState(false);

  const isTitleInvalid = titleTouched && !title.trim();
  const isDescInvalid = descTouched && (!description || description.length < 20);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setTitleTouched(true);
    setDescTouched(true);

    if (!title.trim()) {
      setError('Task Title is required.');
      return;
    }

    if (!description || description.length < 20) {
      setError('Description must be at least 20 characters long.');
      return;
    }

    setLoading(true);

    try {
      await taskService.createTask({
        title: title.trim(),
        description: description.trim(),
        status
      });
      onTaskAdded(); // refresh and navigate to dashboard
    } catch (err) {
      setError(err.message || 'Failed to create task. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-card glass-panel" style={{ maxWidth: '600px', margin: '2rem auto' }}>
      <div className="form-header" style={{ textAlign: 'left', display: 'flex', alignItems: 'center', gap: '1rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '1rem' }}>
        <button onClick={onCancel} className="action-btn" title="Back to Dashboard" style={{ padding: '0.6rem', border: '1px solid var(--border-glass)' }}>
          <ArrowLeft size={18} />
        </button>
        <div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.1rem' }}>Add New Task</h2>
          <p style={{ fontSize: '0.9rem' }}>Fill in details to create a new task</p>
        </div>
      </div>

      {error && (
        <div className="alert-box alert-danger" style={{ marginTop: '1.5rem' }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ marginTop: '1.5rem' }}>
        <div className="form-group">
          <label className="form-label" htmlFor="title">Task Title</label>
          <input
            type="text"
            id="title"
            className="form-input"
            placeholder="e.g. Design Landing Page"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => setTitleTouched(true)}
            required
          />
          {isTitleInvalid && (
            <p className="form-error">Task Title is required</p>
          )}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="status">Initial Status</label>
          <select
            id="status"
            className="form-input"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
          </select>
        </div>

        <div className="form-group" style={{ marginBottom: '1.75rem' }}>
          <label className="form-label" htmlFor="description">
            Description 
            <span style={{ fontSize: '0.8rem', fontWeight: 'normal', color: 'var(--text-muted)', marginLeft: '0.5rem' }}>
              ({description.length}/20 chars min)
            </span>
          </label>
          <textarea
            id="description"
            className="form-input"
            style={{ minHeight: '120px', resize: 'vertical' }}
            placeholder="Describe the task details and goals..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onBlur={() => setDescTouched(true)}
            required
          />
          {isDescInvalid && (
            <p className="form-error">
              {description.length === 0 ? 'Description is required' : `Description is too short (currently ${description.length}/20 characters)`}
            </p>
          )}
        </div>

        <div className="form-actions-inline">
          <button type="button" onClick={onCancel} className="btn-secondary" disabled={loading}>
            Cancel
          </button>
          
          <button 
            type="submit" 
            className="form-submit-btn" 
            style={{ margin: 0, flex: 2 }}
            disabled={loading || isTitleInvalid || isDescInvalid}
          >
            {loading ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                <div className="spinner" style={{ width: '1.2rem', height: '1.2rem', borderWidth: '2px', margin: 0 }}></div>
                <span>Creating...</span>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                <Plus size={18} />
                <span>Create Task</span>
              </div>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddTaskPage;
