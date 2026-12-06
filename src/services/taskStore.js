const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

function createTaskStore(filePath) {
  let writeQueue = Promise.resolve();

  async function readTasks() {
    try {
      const tasks = JSON.parse(await fs.readFile(filePath, 'utf8'));
      if (!Array.isArray(tasks)) throw new Error('Görev dosyası bir JSON dizisi olmalıdır.');
      return tasks;
    } catch (error) {
      if (error.code === 'ENOENT') return [];
      throw error;
    }
  }

  // Aynı anda gelen değişiklikleri sıraya alarak veri kaybını önlüyoruz.
  function mutate(change) {
    const operation = writeQueue.then(async () => {
      const tasks = await readTasks();
      const result = change(tasks);
      if (result === null) return null;
      await fs.mkdir(path.dirname(filePath), { recursive: true });
      const temporaryPath = `${filePath}.tmp`;
      await fs.writeFile(temporaryPath, `${JSON.stringify(tasks, null, 2)}\n`, 'utf8');
      await fs.rename(temporaryPath, filePath);
      return result;
    });
    writeQueue = operation.catch(() => {});
    return operation;
  }

  return {
    async list() {
      await writeQueue;
      return readTasks();
    },
    create(input) {
      return mutate((tasks) => {
        const now = new Date().toISOString();
        const task = { id: randomUUID(), ...input, createdAt: now, updatedAt: now };
        tasks.push(task);
        return task;
      });
    },
    update(id, input) {
      return mutate((tasks) => {
        const index = tasks.findIndex((task) => task.id === id);
        if (index === -1) return null;
        tasks[index] = { ...tasks[index], ...input, updatedAt: new Date().toISOString() };
        return tasks[index];
      });
    },
    remove(id) {
      return mutate((tasks) => {
        const index = tasks.findIndex((task) => task.id === id);
        if (index === -1) return null;
        return tasks.splice(index, 1)[0];
      });
    },
  };
}

module.exports = createTaskStore;
