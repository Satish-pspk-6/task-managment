const Task = require('../models/Task');
const { getWeatherByCity } = require('../utils/weatherService');
const { sendTaskCreatedEmail, sendTaskCompletedEmail } = require('../utils/emailService');

// @desc    Get logged-in user's tasks with filtering, search & pagination
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, priority, search, startDate, endDate } = req.query;

    const query = { user: req.user._id };

    if (status) query.status = status;
    if (priority) query.priority = priority;

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    if (startDate || endDate) {
      query.dueDate = {};
      if (startDate) query.dueDate.$gte = new Date(startDate);
      if (endDate) query.dueDate.$lte = new Date(endDate);
    }

    const numericPage = Number(page);
    const numericLimit = Number(limit);
    const skip = (numericPage - 1) * numericLimit;

    const [tasks, total] = await Promise.all([
      Task.find(query).sort({ createdAt: -1 }).skip(skip).limit(numericLimit),
      Task.countDocuments(query),
    ]);

    res.json({
      data: tasks,
      meta: {
        total,
        page: numericPage,
        lastPage: Math.max(1, Math.ceil(total / numericLimit)),
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get a single task by id
// @route   GET /api/tasks/:id
// @access  Private
const getTaskById = async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ data: task });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Create a task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate, location } = req.body;

    if (!title) return res.status(400).json({ message: 'Title is required' });

    const task = await Task.create({
      user: req.user._id,
      title,
      description,
      status,
      priority,
      dueDate,
      location,
      fileUrl: req.file ? req.file.path : undefined,
    });

    // fire-and-forget integrations — do not block the response on them
    if (location) getWeatherByCity(location).catch(() => {});
    sendTaskCreatedEmail(req.user.email, task).catch(() => {});

    res.status(201).json({ data: task });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update a task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const wasNotDone = task.status !== 'DONE';
    const fields = ['title', 'description', 'status', 'priority', 'dueDate', 'location'];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) task[field] = req.body[field];
    });
    if (req.file) task.fileUrl = req.file.path;

    await task.save();

    if (wasNotDone && task.status === 'DONE') {
      sendTaskCompletedEmail(req.user.email, task).catch(() => {});
    }

    res.json({ data: task });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted', data: task });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get weather for a task's location on demand
// @route   GET /api/tasks/weather?city=
// @access  Private
const getWeather = async (req, res) => {
  try {
    const { city } = req.query;
    const weather = await getWeatherByCity(city);
    res.json({ data: weather });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { getTasks, getTaskById, createTask, updateTask, deleteTask, getWeather };
