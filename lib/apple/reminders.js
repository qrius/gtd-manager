import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

/**
 * Execute AppleScript code
 */
async function runAppleScript(script) {
  try {
    const { stdout, stderr } = await execAsync(`osascript -e '${script.replace(/'/g, "'\\''")}'`);
    if (stderr) console.error('AppleScript warning:', stderr);
    return stdout.trim();
  } catch (error) {
    throw new Error(`AppleScript error: ${error.message}`);
  }
}

/**
 * Get all reminder lists
 */
export async function getReminderLists() {
  const script = `
    tell application "Reminders"
      set listNames to name of every list
      return listNames
    end tell
  `;
  
  const result = await runAppleScript(script);
  return result.split(', ');
}

/**
 * Create or get reminder list by name
 */
export async function ensureList(listName) {
  const script = `
    tell application "Reminders"
      if not (exists list "${listName}") then
        make new list with properties {name:"${listName}"}
      end if
      return name of list "${listName}"
    end tell
  `;
  
  return await runAppleScript(script);
}

/**
 * Create a reminder in a specific list
 */
export async function createReminder(listName, title, notes, dueDate = null) {
  let dueDateClause = '';
  if (dueDate) {
    dueDateClause = `, due date:date "${dueDate}"`;
  }

  const script = `
    tell application "Reminders"
      tell list "${listName}"
        set newReminder to make new reminder with properties {name:"${title}", body:"${notes}"${dueDateClause}}
        return id of newReminder
      end tell
    end tell
  `;
  
  return await runAppleScript(script);
}

/**
 * Get all reminders from a list
 */
export async function getReminders(listName) {
  const script = `
    tell application "Reminders"
      tell list "${listName}"
        set reminderData to {}
        repeat with r in reminders
          set end of reminderData to {id:id of r, name:name of r, completed:completed of r, body:body of r}
        end repeat
        return reminderData
      end tell
    end tell
  `;
  
  const result = await runAppleScript(script);
  // Parse AppleScript record format - this is simplified, may need refinement
  return result;
}

/**
 * Mark reminder as complete
 */
export async function completeReminder(listName, reminderId) {
  const script = `
    tell application "Reminders"
      tell list "${listName}"
        set targetReminder to first reminder whose id is "${reminderId}"
        set completed of targetReminder to true
      end tell
    end tell
  `;
  
  return await runAppleScript(script);
}

/**
 * Delete a reminder
 */
export async function deleteReminder(listName, reminderId) {
  const script = `
    tell application "Reminders"
      tell list "${listName}"
        delete (first reminder whose id is "${reminderId}")
      end tell
    end tell
  `;
  
  return await runAppleScript(script);
}

/**
 * Map context tags to reminder list names
 */
export function contextToListName(context) {
  const map = {
    '@home': 'Home',
    '@computer': 'Work',
    '@phone': 'Calls',
    '@shopping': 'Shopping',
    '@errands': 'Errands'
  };
  
  return map[context] || 'GTD Tasks';
}
