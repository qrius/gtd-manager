/**
 * Get root directory for GTD data
 */
export function getDataRoot() {
  return process.cwd();
}

/**
 * Get path to specific data directory
 */
export function getDataDir(type) {
  const root = getDataRoot();
  const dirs = {
    inbox: 'inbox',
    projects: 'projects',
    tasks: 'tasks',
    ideas: 'ideas',
    archive: 'archive'
  };
  
  const dir = dirs[type];
  if (!dir) {
    throw new Error(`Unknown data type: ${type}`);
  }
  
  return `${root}/${dir}`;
}
