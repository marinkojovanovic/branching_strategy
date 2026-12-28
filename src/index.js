#!/usr/bin/env node
import { createStore } from './todo.js';

const store = createStore();
const [, , command, ...args] = process.argv;

switch (command) {
  case 'add':
    console.log(store.add(args.join(' ')));
    break;
  case 'list':
  case undefined:
    console.log(store.list());
    break;
  default:
    console.error(`Unknown command: ${command}`);
    process.exitCode = 1;
}
