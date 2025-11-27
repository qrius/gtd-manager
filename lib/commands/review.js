import { getDataDir } from '../paths.js';
import { listFiles, readMarkdownFile } from '../markdown.js';
import chalk from 'chalk';

export async function review() {
  try {
    console.log(chalk.bold('\n📥 Inbox'));
    await listDirectory('inbox');

    console.log(chalk.bold('\n📋 Projects'));
    await listDirectory('projects');

    console.log(chalk.bold('\n✓ Tasks'));
    await listDirectory('tasks');

    console.log(chalk.bold('\n💡 Ideas'));
    await listDirectory('ideas');

  } catch (error) {
    console.error('Error during review:', error.message);
    process.exit(1);
  }
}

async function listDirectory(type) {
  const dir = getDataDir(type);
  const files = await listFiles(dir);

  if (files.length === 0) {
    console.log(chalk.gray('  (empty)'));
    return;
  }

  for (const file of files) {
    const data = await readMarkdownFile(file);
    if (data) {
      const title = data.metadata.title || data.content.split('\n')[0] || 'Untitled';
      const status = data.metadata.status ? `[${data.metadata.status}]` : '';
      console.log(`  ${chalk.cyan(data.metadata.id)} ${status} ${title}`);
    }
  }
}
