const fields = ['title', 'description', 'status', 'priority', 'assignee'];
const statuses = ['pending', 'in_progress', 'completed'];
const priorities = ['low', 'medium', 'high'];

// Sadece düzenlenebilir alanları kabul ederek id ve tarihleri koruyoruz.
function validateTask(req, res, next) {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({ error: 'JSON nesnesi göndermelisiniz.' });
  }

  const errors = [];
  for (const key of Object.keys(body)) {
    if (!fields.includes(key)) errors.push(`Bilinmeyen alan: ${key}`);
  }
  if (typeof body.title !== 'string' || !body.title.trim()) {
    errors.push('title boş olmayan bir metin olmalıdır.');
  }
  if (typeof body.assignee !== 'string' || !body.assignee.trim()) {
    errors.push('assignee boş olmayan bir metin olmalıdır.');
  }
  if (body.description !== undefined && typeof body.description !== 'string') {
    errors.push('description metin olmalıdır.');
  }
  if (body.status !== undefined && !statuses.includes(body.status)) {
    errors.push(`status şu değerlerden biri olmalıdır: ${statuses.join(', ')}`);
  }
  if (body.priority !== undefined && !priorities.includes(body.priority)) {
    errors.push(`priority şu değerlerden biri olmalıdır: ${priorities.join(', ')}`);
  }
  if (errors.length) return res.status(400).json({ error: 'Geçersiz görev bilgileri.', details: errors });

  req.taskInput = {
    title: body.title.trim(),
    description: (body.description ?? '').trim(),
    status: body.status ?? 'pending',
    priority: body.priority ?? 'medium',
    assignee: body.assignee.trim(),
  };
  next();
}

module.exports = validateTask;
