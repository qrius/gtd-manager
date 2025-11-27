import fs from 'fs/promises';
import path from 'path';
import matter from 'gray-matter';

/**
 * Generate a unique task ID with timestamp
 */
export function generateTaskId() {
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  const timeStr = Date.now().toString().slice(-4);
  return `task-${dateStr}-${timeStr}`;
}

/**
 * Generate a unique project ID
 */
export function generateProjectId() {
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  const timeStr = Date.now().toString().slice(-4);
  return `proj-${dateStr}-${timeStr}`;
}

/**
 * Read a markdown file and parse frontmatter + content
 */
export async function readMarkdownFile(filePath) {
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    const parsed = matter(content);
    return {
      metadata: parsed.data,
      content: parsed.content,
      raw: content
    };
  } catch (error) {
    if (error.code === 'ENOENT') {
      return null;
    }
    throw error;
  }
}

/**
 * Write markdown file with frontmatter
 */
export async function writeMarkdownFile(filePath, metadata, content) {
  const formatted = matter.stringify(content, metadata);
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, formatted, 'utf-8');
}

/**
 * Parse task lines from markdown content
 * Returns array of { id, text, status, indent, contexts, subtasks }
 */
export function parseTasks(content) {
  const lines = content.split('\n');
  const tasks = [];
  const taskStack = [];

  for (const line of lines) {
    const match = line.match(/^(\s*)- \[([ x~?])\] (#[\w-]+)?\s*(.+?)(\s+@\w+)*$/);
    if (!match) continue;

    const indent = match[1].length;
    const status = match[2];
    const id = match[3]?.slice(1); // Remove #
    const text = match[4].trim();
    const contexts = (line.match(/@\w+/g) || []).map(c => c.slice(1));

    const task = {
      id,
      text,
      status,
      indent,
      contexts,
      subtasks: []
    };

    // Find parent based on indentation
    while (taskStack.length > 0 && taskStack[taskStack.length - 1].indent >= indent) {
      taskStack.pop();
    }

    if (taskStack.length > 0) {
      taskStack[taskStack.length - 1].subtasks.push(task);
    } else {
      tasks.push(task);
    }

    taskStack.push(task);
  }

  return tasks;
}

/**
 * Format tasks back to markdown lines
 */
export function formatTasks(tasks, indent = 0) {
  const lines = [];
  
  for (const task of tasks) {
    const spaces = '  '.repeat(indent);
    const statusChar = task.status === 'x' ? 'x' : task.status || ' ';
    const id = task.id ? `#${task.id} ` : '';
    const contexts = task.contexts?.length ? ' ' + task.contexts.map(c => `@${c}`).join(' ') : '';
    
    lines.push(`${spaces}- [${statusChar}] ${id}${task.text}${contexts}`);
    
    if (task.subtasks?.length) {
      lines.push(...formatTasks(task.subtasks, indent + 1));
    }
  }
  
  return lines;
}

/**
 * List all files in a directory matching pattern
 */
export async function listFiles(dir, extension = '.md') {
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    return entries
      .filter(entry => entry.isFile() && entry.name.endsWith(extension))
      .map(entry => path.join(dir, entry.name));
  } catch (error) {
    if (error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }
}
