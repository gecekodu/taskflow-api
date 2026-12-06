const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { once } = require('node:events');
const createApp = require('../src/app');

async function setup(t) {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'taskflow-test-'));
  const dataFile = path.join(directory, 'tasks.json');
  const logs = [];
  const options = { dataFile, requestLogger: (req, res, next) => { logs.push(req.method); next(); } };
  const server = createApp(options).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await fs.rm(directory, { recursive: true, force: true });
  });
  const base = `http://127.0.0.1:${server.address().port}`;
  async function request(url, method = 'GET', body) {
    return fetch(`${base}${url}`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  }
  return { request, dataFile, logs, options, base };
}

const input = { title: 'API projesi', description: 'CRUD geliştir', assignee: 'Emre', priority: 'high' };

test('CRUD akışı, logger ve dosyada kalıcılık', async (t) => {
  const { request, dataFile, logs, options } = await setup(t);
  assert.deepEqual(await (await request('/tasks')).json(), []);
  const createdResponse = await request('/tasks', 'POST', input);
  assert.equal(createdResponse.status, 201);
  const created = await createdResponse.json();
  assert.equal(created.status, 'pending');
  assert.equal(createdResponse.headers.get('location'), `/tasks/${created.id}`);
  assert.equal((await (await request(`/tasks/${created.id}`)).json()).title, input.title);

  // Yeni uygulama örneği, aynı dosyadaki kaydı yeniden okuyabilmeli.
  const secondServer = createApp(options).listen(0, '127.0.0.1');
  await once(secondServer, 'listening');
  try {
    const response = await fetch(`http://127.0.0.1:${secondServer.address().port}/tasks`);
    assert.equal((await response.json())[0].id, created.id);
  } finally {
    await new Promise((resolve) => secondServer.close(resolve));
  }

  const updated = await request(`/tasks/${created.id}`, 'PUT', { ...input, status: 'completed' });
  assert.equal(updated.status, 200);
  assert.equal((await updated.json()).status, 'completed');
  assert.equal(JSON.parse(await fs.readFile(dataFile, 'utf8'))[0].status, 'completed');
  const deleted = await request(`/tasks/${created.id}`, 'DELETE');
  assert.equal(deleted.status, 204);
  assert.equal(await deleted.text(), '');
  assert.equal((await request(`/tasks/${created.id}`)).status, 404);
  assert.deepEqual(await (await request('/tasks')).json(), []);
  for (const method of ['GET', 'POST', 'PUT', 'DELETE']) assert.ok(logs.includes(method));
});

test('geçersiz veri ve bulunamayan endpointler', async (t) => {
  const { request, base } = await setup(t);
  for (const body of [{}, [], { ...input, title: ' ' }, { ...input, assignee: null },
    { ...input, status: 'unknown' }, { ...input, priority: 'urgent' },
    { ...input, description: 5 }, { ...input, id: 'override' }]) {
    assert.equal((await request('/tasks', 'POST', body)).status, 400);
  }
  assert.equal((await fetch(`${base}/tasks`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{broken',
  })).status, 400);
  assert.equal((await request('/missing')).status, 404);
  assert.equal((await request('/tasks/missing', 'PUT', input)).status, 404);
  assert.equal((await request('/tasks/missing', 'DELETE')).status, 404);
  assert.deepEqual(await (await request('/tasks')).json(), []);
});

test('eşzamanlı eklemelerde kayıtlar kaybolmaz', async (t) => {
  const { request } = await setup(t);
  const responses = await Promise.all(Array.from({ length: 15 }, (_, i) =>
    request('/tasks', 'POST', { ...input, title: `Görev ${i}` })));
  for (const response of responses) assert.equal(response.status, 201);
  const tasks = await (await request('/tasks')).json();
  assert.equal(tasks.length, 15);
  assert.equal(new Set(tasks.map((task) => task.id)).size, 15);
});
