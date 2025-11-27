#!/usr/bin/env node

import { Command } from 'commander';
import { capture } from '../lib/commands/capture.js';
import { process as processInbox } from '../lib/commands/process.js';
import { sync } from '../lib/commands/sync.js';
import { review } from '../lib/commands/review.js';
import { captureEmail } from '../lib/commands/email.js';

const program = new Command();

program
  .name('gtd')
  .description('AI-powered task management with Apple ecosystem integration')
  .version('0.1.0');

program
  .command('capture <text>')
  .description('Capture a task, project, or idea in natural language')
  .action(capture);

program
  .command('email')
  .description('Capture task from selected email in Mail.app')
  .action(captureEmail);

program
  .command('process')
  .description('Process inbox items with AI assistance')
  .action(processInbox);

program
  .command('sync')
  .description('Sync tasks to Apple Reminders and Calendar')
  .action(sync);

program
  .command('review')
  .description('Review all projects and tasks')
  .action(review);

program.parse();
