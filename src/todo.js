export function createStore() {
  const items = [];
  let nextId = 1;

  return {
    add(title) {
      if (typeof title !== 'string' || title.trim() === '') {
        throw new Error('Title is required');
      }
      const item = { id: nextId++, title: title.trim(), done: false };
      items.push(item);
      return item;
    },
    list() {
      return items.map((item) => ({ ...item }));
    },
  };
}
