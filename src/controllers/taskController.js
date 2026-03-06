const Task = require('../models/Task');

/**
 * @desc    Get all tasks (user sees own, admin sees all)
 * @route   GET /api/v1/tasks
 * @access  Private
 */
exports.getTasks = async (req, res, next) => {
    try {
        let query;

        // Admin can see all tasks; regular users see only their own
        if (req.user.role === 'admin') {
            query = Task.find().populate('user', 'name email');
        } else {
            query = Task.find({ user: req.user.id });
        }

        // Filtering by status or priority via query params
        if (req.query.status) {
            query = query.where('status').equals(req.query.status);
        }
        if (req.query.priority) {
            query = query.where('priority').equals(req.query.priority);
        }

        // Sorting
        const sortBy = req.query.sort || '-createdAt';
        query = query.sort(sortBy);

        // Pagination
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 20;
        const skip = (page - 1) * limit;
        query = query.skip(skip).limit(limit);

        const tasks = await query;

        res.status(200).json({
            success: true,
            count: tasks.length,
            page,
            data: tasks,
        });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc    Get single task
 * @route   GET /api/v1/tasks/:id
 * @access  Private
 */
exports.getTask = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id).populate('user', 'name email');

        if (!task) {
            return res.status(404).json({ success: false, error: 'Task not found' });
        }

        // Users can only see their own tasks (admins can see any)
        if (task.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
            return res
                .status(403)
                .json({ success: false, error: 'Not authorized to access this task' });
        }

        res.status(200).json({ success: true, data: task });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc    Create a task
 * @route   POST /api/v1/tasks
 * @access  Private
 */
exports.createTask = async (req, res, next) => {
    try {
        req.body.user = req.user.id;
        const task = await Task.create(req.body);
        res.status(201).json({ success: true, data: task });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc    Update a task
 * @route   PUT /api/v1/tasks/:id
 * @access  Private (owner or admin)
 */
exports.updateTask = async (req, res, next) => {
    try {
        let task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ success: false, error: 'Task not found' });
        }

        // Only owner or admin can update
        if (task.user.toString() !== req.user.id && req.user.role !== 'admin') {
            return res
                .status(403)
                .json({ success: false, error: 'Not authorized to update this task' });
        }

        task = await Task.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });

        res.status(200).json({ success: true, data: task });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc    Delete a task
 * @route   DELETE /api/v1/tasks/:id
 * @access  Private (owner or admin)
 */
exports.deleteTask = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ success: false, error: 'Task not found' });
        }

        // Only owner or admin can delete
        if (task.user.toString() !== req.user.id && req.user.role !== 'admin') {
            return res
                .status(403)
                .json({ success: false, error: 'Not authorized to delete this task' });
        }

        await task.deleteOne();
        res.status(200).json({ success: true, data: {} });
    } catch (err) {
        next(err);
    }
};
