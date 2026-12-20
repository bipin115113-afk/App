const router = require('express').Router();
const mongoose = require('mongoose');
const Task = require('../Model/task');

// Forwards rejected promises from async handlers to the global error handler.
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const FIELDS = ['title', 'description', 'isCompleted', 'dueDate'];
const pick = (body) =>
  Object.fromEntries(FIELDS.filter((k) => body && body[k] !== undefined).map((k) => [k, body[k]]));

const badRequest = (res, message) => res.status(400).json({ error: message });
const notFound = (res) => res.status(404).json({ error: 'Task not found' });
const validId = (id) => mongoose.Types.ObjectId.isValid(id) && String(new mongoose.Types.ObjectId(id)) === id;

// Rejects non-boolean isCompleted so "yes" is not silently coerced.
const checkBoolean = (data) =>
  data.isCompleted !== undefined && typeof data.isCompleted !== 'boolean'
    ? 'isCompleted must be a boolean'
    : null;

// CREATE
const createTask = async (req, res) => {
  const data = pick(req.body);
  const err = checkBoolean(data);
  if (err) return badRequest(res, err);
  const task = await Task.create({ ...data, owner: req.user.id });
  res.status(201).json(task);
};

// READ ALL (+ ?completed=true|false)
const getTasks = async (req, res) => {
  const filter = { owner: req.user.id };
  if (req.query.completed !== undefined) {
    if (!['true', 'false'].includes(req.query.completed))
      return badRequest(res, 'completed must be "true" or "false"');
    filter.isCompleted = req.query.completed === 'true';
  }
  const tasks = await Task.find(filter).sort({ createdAt: -1 });
  res.status(200).json(tasks);
};

// READ ONE
const getTaskById = async (req, res) => {
  if (!validId(req.params.id)) return notFound(res);
  const task = await Task.findOne({ _id: req.params.id, owner: req.user.id });
  if (!task) return notFound(res);
  res.status(200).json(task);
};

// UPDATE (PUT / PATCH)
const updateTask = async (req, res) => {
  if (!validId(req.params.id)) return notFound(res);
  const data = pick(req.body);
  if (Object.keys(data).length === 0) return badRequest(res, 'No valid fields supplied to update');
  const err = checkBoolean(data);
  if (err) return badRequest(res, err);
  const task = await Task.findOneAndUpdate({ _id: req.params.id, owner: req.user.id }, data, {
    new: true,
    runValidators: true, // validate the modifications before saving
  });
  if (!task) return notFound(res);
  res.status(200).json(task);
};

// DELETE
const deleteTask = async (req, res) => {
  if (!validId(req.params.id)) return notFound(res);
  const task = await Task.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
  if (!task) return notFound(res);
  res.status(204).send();
};

router.route('/').post(wrap(createTask)).get(wrap(getTasks));
router
  .route('/:id')
  .get(wrap(getTaskById))
  .put(wrap(updateTask))
  .patch(wrap(updateTask))
  .delete(wrap(deleteTask));

module.exports = router;
