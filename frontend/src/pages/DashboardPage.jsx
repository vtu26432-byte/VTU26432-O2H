import React, { useState, useEffect, useCallback } from 'react';
import { taskService } from '../services/api';
import DashboardStats from '../components/DashboardStats';
import TaskCard from '../components/TaskCard';
import { Plus, Search, ArrowUpDown, RefreshCw, Archive } from 'lucide-react';

const DashboardPage = ({ onNavigateToAddTask }) => {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filtering, Searching, Sorting, Pagination States
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState('DESC'); // DESC = Newest, ASC = Oldest
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Debounce search query to avoid overloading API
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setCurrentPage(1); // Reset page on search
    }, 400);

    return () => clearTimeout(handler);
  }, [searchQuery]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      // Get Tasks
      const tasksData = await taskService.getTasks({
        status: statusFilter,
        search: debouncedSearch,
        sort: sortOrder,
        page: currentPage,
        limit: 6 // 6 items per page looks excellent in a 3-column grid
      });

      setTasks(tasksData.tasks);
      setTotalPages(tasksData.totalPages || 1);

      // Get stats
      const statsData = await taskService.getStats();
      setStats(statsData);
    } catch (err) {
      setError('Failed to fetch dashboard data. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, debouncedSearch, sortOrder, currentPage]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await taskService.updateTask(id, { status: newStatus });
      // Re-fetch data to sync stats and grid
      fetchData();
    } catch (err) {
      alert('Failed to update task status.');
      console.error(err);
    }
  };

  const handleDeleteTask = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await taskService.deleteTask(id);
        // If it was the last item on the page, go back a page
        if (tasks.length === 1 && currentPage > 1) {
          setCurrentPage(prev => prev - 1);
        } else {
          fetchData();
        }
      } catch (err) {
        alert('Failed to delete task.');
        console.error(err);
      }
    }
  };

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const handleFilterChange = (e) => {
    setStatusFilter(e.target.value);
    setCurrentPage(1); // Reset page on filter
  };

  const handleSortChange = (e) => {
    setSortOrder(e.target.value);
    setCurrentPage(1); // Reset page on sort
  };

  return (
    <div className="page-container">
      {/* Dynamic Statistics Panel */}
      <DashboardStats stats={stats} />

      {/* Toolbar / Search / Filters */}
      <div className="dashboard-toolbar glass-panel">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search tasks by title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="toolbar-filters">
          <select 
            value={statusFilter} 
            onChange={handleFilterChange} 
            className="filter-select"
            title="Filter by Status"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          <select 
            value={sortOrder} 
            onChange={handleSortChange} 
            className="sort-select"
            title="Sort Tasks"
          >
            <option value="DESC">Newest First</option>
            <option value="ASC">Oldest First</option>
          </select>

          <button onClick={onNavigateToAddTask} className="add-task-btn">
            <Plus size={18} />
            <span>New Task</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="alert-box alert-danger">
          <span>{error}</span>
          <button onClick={fetchData} className="action-btn" style={{ marginLeft: 'auto' }}>
            <RefreshCw size={16} />
          </button>
        </div>
      )}

      {/* Task Listing */}
      {loading ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p style={{ color: 'var(--text-secondary)' }}>Loading your dashboard data...</p>
        </div>
      ) : tasks.length === 0 ? (
        <div className="empty-state glass-panel">
          <Archive size={48} style={{ color: 'var(--text-muted)' }} />
          <h3>No Tasks Found</h3>
          <p>
            {debouncedSearch || statusFilter !== 'All' 
              ? "We couldn't find any tasks matching your filters." 
              : "You haven't created any tasks yet. Get started by creating your first task!"}
          </p>
          {!(debouncedSearch || statusFilter !== 'All') && (
            <button onClick={onNavigateToAddTask} className="add-task-btn">
              <Plus size={18} />
              <span>Create Task</span>
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="tasks-grid">
            {tasks.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onUpdateStatus={handleUpdateStatus}
                onDelete={handleDeleteTask}
              />
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="pagination">
              <button 
                onClick={() => handlePageChange(currentPage - 1)} 
                disabled={currentPage === 1}
                className="page-btn"
              >
                Prev
              </button>
              
              {Array.from({ length: totalPages }, (_, index) => {
                const pageNumber = index + 1;
                return (
                  <button
                    key={pageNumber}
                    onClick={() => handlePageChange(pageNumber)}
                    className={`page-btn ${currentPage === pageNumber ? 'active' : ''}`}
                  >
                    {pageNumber}
                  </button>
                );
              })}

              <button 
                onClick={() => handlePageChange(currentPage + 1)} 
                disabled={currentPage === totalPages}
                className="page-btn"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default DashboardPage;
