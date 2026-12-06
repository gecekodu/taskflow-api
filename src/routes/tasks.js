const express = require('express');
const validateTask = require('../middleware/validateTask');

function createTaskRouter(store) {
  const router = express.Router();

  router.get('/', async (req, res) => {
    res.json(await store.list());
  });

  router.get('/:id', async (req, res) => {
    const task = (await store.list()).find((item) => item.id === req.params.id);
    if (!task) return res.status(404).json({ error: 'Görev bulunamadı.' });
    res.json(task);
  });

  router.post('/', validateTask, async (req, res) => {
    const task = await store.create(req.taskInput);
    res.location(`/tasks/${task.id}`).status(201).json(task);
  });

  router.put('/:id', validateTask, async (req, res) => {
    const task = await store.update(req.params.id, req.taskInput);
    if (!task) return res.status(404).json({ error: 'Görev bulunamadı.' });
    res.json(task);
  });

  router.delete('/:id', async (req, res) => {
    const task = await store.remove(req.params.id);
    if (!task) return res.status(404).json({ error: 'Görev bulunamadı.' });
    res.status(204).end();
  });

  return router;
}

module.exports = createTaskRouter;
