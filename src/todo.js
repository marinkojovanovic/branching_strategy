export function createStore(initialItems = []) {
  const items = initialItems.map((item) => ({ ...item }));
  let nextId = items.reduce((max, item) => Math.max(max, item.id), 0) + 1;

  function indexOf(id) {
    const index = items.findIndex((i) => i.id === id);
    if (index === -1) throw new Error(`Todo ${id} not found`);
    return index;
  }

  return {
    add(title) {
      if (typeof title !== 'string' || title.trim() === '') {
        throw new Error('Title is required');
      }
      const item = { id: nextId++, title: title.trim(), done: false };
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
    edit(id, title) {
      if (typeof title !== 'string' || title.trim() === '') {
        throw new Error('Title is required');
      }
      const item = items.find((i) => i.id === id);
      if (!item) throw new Error(`Todo ${id} not found`);
      item.title = title.trim();
      return { ...item };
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
