import fs from 'fs/promises';
import path from 'path';
import { getDataDir } from '../paths.js';
import { generateTaskId, writeMarkdownFile } from '../markdown.js';

export async function capture(text) {
  try {
    const timestamp = new Date().toISOString();
    const id = generateTaskId();
    const filename = `${id}.md`;
    const filePath = path.join(getDataDir('inbox'), filename);

    const metadata = {
      id,
      captured: timestamp,
      status: 'inbox'
    };

    const content = text;

    await writeMarkdownFile(filePath, metadata, content);
    
    console.log(`Captured to inbox: ${filename}`);
  } catch (error) {
    console.error('Error capturing:', error.message);
    process.exit(1);
  }
}
