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
 * Get selected email from Mail.app
 */
export async function getSelectedEmail() {
  const script = `
    tell application "Mail"
      if (count of selection) is 0 then
        return "No email selected"
      end if
      
      set selectedMessage to item 1 of selection
      set msgSubject to subject of selectedMessage
      set msgSender to sender of selectedMessage
      set msgContent to content of selectedMessage
      set msgDate to date received of selectedMessage
      set msgId to message id of selectedMessage
      
      return msgSubject & "|||" & msgSender & "|||" & msgContent & "|||" & msgId
    end tell
  `;
  
  const result = await runAppleScript(script);
  if (result === 'No email selected') {
    return null;
  }
  
  const [subject, sender, content, messageId] = result.split('|||');
  return {
    subject,
    sender,
    content,
    messageId,
    messageUrl: `message://%3c${messageId}%3e`
  };
}

/**
 * Extract action items from email using AI
 */
export function extractActionItems(emailContent) {
  // This is a simple heuristic - could be enhanced with AI
  const lines = emailContent.split('\n');
  const actions = [];
  
  for (const line of lines) {
    const trimmed = line.trim();
    if (
      trimmed.match(/^[-*•]\s+/) || // Bullet points
      trimmed.toLowerCase().includes('please') ||
      trimmed.toLowerCase().includes('could you') ||
      trimmed.toLowerCase().includes('need to')
    ) {
      actions.push(trimmed.replace(/^[-*•]\s+/, ''));
    }
  }
  
  return actions;
}
