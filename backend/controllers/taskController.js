const Task = require('../models/Task');
const { Op } = require('sequelize');

// @desc    Get all tasks for logged in user (with filters, search, pagination, sort)
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res) => {
  const { status, search, sort = 'DESC', page = 1, limit = 6 } = req.query;

  const whereClause = { userId: req.user.id };

  // Filter by status
  if (status && status !== 'All') {
    whereClause.status = status;
  }

  // Search by title (case-insensitive in SQLite/MySQL)
  if (search) {
    whereClause.title = { [Op.like]: `%${search}%` };
  }

  // Pagination details
  const limitVal = parseInt(limit, 10);
  const pageVal = parseInt(page, 10);
  const offset = (pageVal - 1) * limitVal;

  try {
    const { count, rows } = await Task.findAndCountAll({
      where: whereClause,
      order: [['createdAt', sort === 'ASC' ? 'ASC' : 'DESC']],
      limit: limitVal,
      offset: offset
    });

    return res.json({
      tasks: rows,
      totalItems: count,
      totalPages: Math.ceil(count / limitVal),
      currentPage: pageVal
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Server error retrieving tasks',
      error: error.message
    });
  }
};

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res) => {
  const { title, description, status } = req.body;

  if (!title) {
    return res.status(400).json({ message: 'Task Title is required' });
  }

  if (!description || description.length < 20) {
    return res.status(400).json({ message: 'Description must be at least 20 characters long' });
  }

  try {
    const task = await Task.create({
      title,
      description,
      status: status || 'Pending',
      userId: req.user.id
    });

    return res.status(201).json(task);
  } catch (error) {
    return res.status(500).json({
      message: 'Server error creating task',
      error: error.message
    });
  }
};

// @desc    Update task status (or full task details)
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res) => {
  const { id } = req.params;
  const { status, title, description } = req.body;

  try {
    const task = await Task.findOne({ where: { id, userId: req.user.id } });

    if (!task) {
      return res.status(404).json({ message: 'Task not found or unauthorized' });
    }

    if (status) {
      if (!['Pending', 'In Progress', 'Completed'].includes(status)) {
        return res.status(400).json({ message: 'Invalid status value' });
      }
      task.status = status;
    }

    if (title !== undefined) {
      task.title = title;
    }

    if (description !== undefined) {
      if (description.length < 20) {
        return res.status(400).json({ message: 'Description must be at least 20 characters long' });
      }
      task.description = description;
    }

    await task.save();

    return res.json(task);
  } catch (error) {
    return res.status(500).json({
      message: 'Server error updating task',
      error: error.message
    });
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res) => {
  const { id } = req.params;

  try {
    const task = await Task.findOne({ where: { id, userId: req.user.id } });

    if (!task) {
      return res.status(404).json({ message: 'Task not found or unauthorized' });
    }

    await task.destroy();

    return res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    return res.status(500).json({
      message: 'Server error deleting task',
      error: error.message
    });
  }
};

// @desc    Get dashboard statistics
// @route   GET /api/tasks/stats
// @access  Private
const getTaskStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const total = await Task.count({ where: { userId } });
    const pending = await Task.count({ where: { userId, status: 'Pending' } });
    const inProgress = await Task.count({ where: { userId, status: 'In Progress' } });
    const completed = await Task.count({ where: { userId, status: 'Completed' } });

    return res.json({
      total,
      pending,
      inProgress,
      completed
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Server error retrieving statistics',
      error: error.message
    });
  }
};

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  getTaskStats
};
