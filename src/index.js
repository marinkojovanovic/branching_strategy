#!/usr/bin/env node
import { createStore } from './todo.js';
import { loadItems, saveItems } from './storage.js';
import { toCsv } from './csv.js';

const file = process.env.TODO_FILE ?? 'todos.json';
const store = createStore(loadItems(file));
const [, , command, ...args] = process.argv;
const id = Number(args[0]);

try {
  switch (command) {
    case 'add':
      console.log(store.add(args.join(' ')));
      break;
    case 'done':
      console.log(store.complete(id));
      break;
    case 'rm':
      console.log(store.remove(id));
      break;
    case 'edit':
      console.log(store.edit(id, args.slice(1).join(' ')));
      break;
    case 'list':
    case undefined:
      console.log(store.list({ status: args[0] ?? 'all' }));
      break;
    case 'export':
      process.stdout.write(toCsv(store.list({ status: args[0] ?? 'all' })));
      break;
    default:
      throw new Error(`Unknown command: ${command}`);
  }
  saveItems(file, store.list());
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
}
