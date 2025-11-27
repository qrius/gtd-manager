import path from 'path';
import fs from 'fs/promises';
import { getDataDir } from '../paths.js';
import { listFiles, readMarkdownFile, writeMarkdownFile, generateProjectId, generateTaskId } from '../markdown.js';
import { parseInput, inferContexts } from '../ai.js';
import chalk from 'chalk';
import readline from 'readline';

export async function process() {
  try {
    if (!process.env.ANTHROPIC_API_KEY) {
      console.error(chalk.red('Error: ANTHROPIC_API_KEY not set'));
      console.error('Set your API key: export ANTHROPIC_API_KEY=your_key_here');
      process.exit(1);
    }

    const inboxDir = getDataDir('inbox');
    const files = await listFiles(inboxDir);

    if (files.length === 0) {
      console.log(chalk.gray('Inbox is empty'));
      return;
    }

    console.log(chalk.bold(`\nProcessing ${files.length} inbox items...\n`));

    for (const file of files) {
      const data = await readMarkdownFile(file);
      if (!data) continue;

      console.log(chalk.cyan(`\n"${data.content.trim()}"`));
      console.log(chalk.gray(`ID: ${data.metadata.id}`));

      // Parse with AI
      const parsed = await parseInput(data.content);
      const autoContexts = inferContexts(data.content);
      const allContexts = [...new Set([...parsed.contexts, ...autoContexts])];

      console.log(chalk.yellow(`\nAI suggests:`));
      console.log(`  Type: ${parsed.type}`);
      console.log(`  Title: ${parsed.title}`);
      if (allContexts.length) {
        console.log(`  Contexts: ${allContexts.join(', ')}`);
      }
      if (parsed.dueDate) {
        console.log(`  Due: ${parsed.dueDate}`);
      }

      // Ask user for confirmation
      const action = await askUser('\nAction: (k)eep in inbox, (t)ask, (p)roject, (i)dea, (d)elete?');

      if (action === 'd') {
        await fs.unlink(file);
        console.log(chalk.gray('Deleted'));
        continue;
      }

      if (action === 'k') {
        console.log(chalk.gray('Keeping in inbox'));
        continue;
      }

      // Create task/project/idea
      if (action === 't') {
        await createTask(parsed, allContexts, data);
        await fs.unlink(file);
      } else if (action === 'p') {
        await createProject(parsed, allContexts, data);
        await fs.unlink(file);
      } else if (action === 'i') {
        await createIdea(parsed, data);
        await fs.unlink(file);
      }
    }

    console.log(chalk.green('\nInbox processing complete'));
  } catch (error) {
    console.error(chalk.red('Error during processing:'), error.message);
    process.exit(1);
  }
}

async function createTask(parsed, contexts, originalData) {
  const id = generateTaskId();
  const metadata = {
    id,
    title: parsed.title,
    status: 'active',
    created: new Date().toISOString(),
    contexts
  };

  if (parsed.dueDate) {
    metadata.due = parsed.dueDate;
  }

  const content = `## Task\n\n${originalData.content}`;
  const taskPath = path.join(getDataDir('tasks'), `${id}.md`);
  
  await writeMarkdownFile(taskPath, metadata, content);
  console.log(chalk.green(`Created task: ${id}`));
}

async function createProject(parsed, contexts, originalData) {
  const id = generateProjectId();
  const metadata = {
    id,
    title: parsed.title,
    status: 'active',
    created: new Date().toISOString()
  };

  let content = `## Overview\n\n${originalData.content}\n\n## Tasks\n\n`;
  
  if (parsed.subtasks && parsed.subtasks.length) {
    for (const subtask of parsed.subtasks) {
      const taskId = generateTaskId();
      content += `- [ ] #${taskId} ${subtask}\n`;
    }
  }

  const projectPath = path.join(getDataDir('projects'), `${id}.md`);
  await writeMarkdownFile(projectPath, metadata, content);
  console.log(chalk.green(`Created project: ${id}`));
}

async function createIdea(parsed, originalData) {
  const id = generateTaskId();
  const metadata = {
    id,
    title: parsed.title,
    status: 'someday',
    created: new Date().toISOString()
  };

  const content = originalData.content;
  const ideaPath = path.join(getDataDir('ideas'), `${id}.md`);
  
  await writeMarkdownFile(ideaPath, metadata, content);
  console.log(chalk.green(`Created idea: ${id}`));
}

function askUser(question) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  return new Promise(resolve => {
    rl.question(question + ' ', answer => {
      rl.close();
      resolve(answer.trim().toLowerCase());
    });
  });
}
