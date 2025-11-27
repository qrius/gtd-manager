import { getDataDir } from '../paths.js';
import { listFiles, readMarkdownFile, writeMarkdownFile } from '../markdown.js';
import { ensureList, createReminder, contextToListName } from '../apple/reminders.js';
import chalk from 'chalk';

export async function sync() {
  try {
    console.log(chalk.bold('Syncing to Apple Reminders...\n'));

    // Sync tasks
    const tasksDir = getDataDir('tasks');
    const taskFiles = await listFiles(tasksDir);

    for (const file of taskFiles) {
      const data = await readMarkdownFile(file);
      if (!data || data.metadata.status === 'completed') continue;

      // Skip if already synced
      if (data.metadata.reminderId) {
        console.log(chalk.gray(`Skipping ${data.metadata.id} (already synced)`));
        continue;
      }

      // Determine list based on contexts
      const context = data.metadata.contexts?.[0] || '@computer';
      const listName = contextToListName(context);

      await ensureList(listName);

      const notes = `Task ID: ${data.metadata.id}\n\n${data.content}`;
      const reminderId = await createReminder(
        listName,
        data.metadata.title,
        notes,
        data.metadata.due
      );

      // Update markdown with reminder ID
      data.metadata.reminderId = reminderId;
      data.metadata.syncedAt = new Date().toISOString();
      await writeMarkdownFile(file, data.metadata, data.content);

      console.log(chalk.green(`✓ Synced ${data.metadata.id} → ${listName}`));
    }

    // Sync projects
    const projectsDir = getDataDir('projects');
    const projectFiles = await listFiles(projectsDir);

    for (const file of projectFiles) {
      const data = await readMarkdownFile(file);
      if (!data || data.metadata.status === 'completed') continue;

      if (data.metadata.reminderId) {
        console.log(chalk.gray(`Skipping project ${data.metadata.id} (already synced)`));
        continue;
      }

      const listName = 'GTD Projects';
      await ensureList(listName);

      const notes = `Project ID: ${data.metadata.id}\n\nSee markdown file for tasks`;
      const reminderId = await createReminder(
        listName,
        data.metadata.title,
        notes
      );

      data.metadata.reminderId = reminderId;
      data.metadata.syncedAt = new Date().toISOString();
      await writeMarkdownFile(file, data.metadata, data.content);

      console.log(chalk.green(`✓ Synced project ${data.metadata.id}`));
    }

    console.log(chalk.bold('\n✓ Sync complete'));
  } catch (error) {
    console.error(chalk.red('Error during sync:'), error.message);
    process.exit(1);
  }
}
