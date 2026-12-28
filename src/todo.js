const PRIORITIES = ['low', 'normal', 'high'];

// Fajlovi sačuvani pre preimenovanja imaju `title` umesto `text`.
function migrate({ title, ...item }) {
  return { ...item, text: item.text ?? title };
}

export function createStore(initialItems = []) {
  const items = initialItems.map(migrate);
  let nextId = items.reduce((max, item) => Math.max(max, item.id), 0) + 1;

  function indexOf(id) {
    const index = items.findIndex((i) => i.id === id);
    if (index === -1) throw new Error(`Todo ${id} not found`);
    return index;
  }

  return {
    add(text, { priority = 'normal' } = {}) {
      if (typeof text !== 'string' || text.trim() === '') {
        throw new Error('Text is required');
      }
      if (!PRIORITIES.includes(priority)) throw new Error(`Unknown priority: ${priority}`);
      const item = { id: nextId++, text: text.trim(), priority, done: false };
      items.push(item);
      return item;
    },
    complete(id) {
      const item = items[indexOf(id)];
      item.done = true;
      return { ...item };
    },
    remove(id) {
      const [removed] = items.splice(indexOf(id), 1);
      return { ...removed };
    },
    edit(id, text) {
      if (typeof text !== 'string' || text.trim() === '') {
        throw new Error('Text is required');
      }
      const item = items.find((i) => i.id === id);
      if (!item) throw new Error(`Todo ${id} not found`);
      item.text = text.trim();
      return { ...item };
    },
    clearDone() {
      const removed = items.filter((i) => i.done);
      const kept = items.filter((i) => !i.done);
      items.length = 0;
      items.push(...kept);
      return removed.map((item) => ({ ...item }));
    },
    search(query) {
      const needle = query.trim().toLowerCase();
      return items.filter((i) => i.text.toLowerCase().includes(needle)).map((item) => ({ ...item }));
    },
    list({ status = 'all' } = {}) {
      const filters = {
        all: () => true,
        done: (item) => item.done,
        pending: (item) => !item.done,
      };
      const filter = filters[status];
      if (!filter) throw new Error(`Unknown status: ${status}`);
      return items.filter(filter).map((item) => ({ ...item }));
    },
  };
}
