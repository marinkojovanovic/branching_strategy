#!/usr/bin/env node
import { createStore } from './todo.js';
import { loadItems, saveItems } from './storage.js';
import { toCsv } from './csv.js';
import { isEnabled } from './flags.js';

const file = process.env.TODO_FILE ?? 'todos.json';
const store = createStore(loadItems(file));
const [, , command = 'list', ...args] = process.argv;
const id = Number(args[0]);

const commands = {
  add: () => console.log(store.add(args.join(' '))),
  done: () => console.log(store.complete(id)),
  rm: () => console.log(store.remove(id)),
  edit: () => console.log(store.edit(id, args.slice(1).join(' '))),
  list: () => console.log(store.list({ status: args[0] ?? 'all' })),
  clear: () => console.log(store.clearDone()),
  // Flag FEATURE_SEARCH (vlasnik: dev B, rok: v0.3.0). Nedovršeno: nema rangiranja ni fuzzy pretrage.
  ...(isEnabled('search') && {
    search: () => {
      const query = args.join(' ').toLowerCase();
      console.log(store.list().filter((item) => item.text.toLowerCase().includes(query)));
    },
  }),
  export: () => process.stdout.write(toCsv(store.list({ status: args[0] ?? 'all' }))),
};

try {
  const run = commands[command];
  if (!run) throw new Error(`Unknown command: ${command}`);
  run();
  saveItems(file, store.list());
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
}
