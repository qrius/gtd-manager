import path from 'path';
import { getDataDir } from '../paths.js';
import { generateTaskId, writeMarkdownFile } from '../markdown.js';
import { getSelectedEmail, extractActionItems } from '../apple/mail.js';
import chalk from 'chalk';

export async function captureEmail() {
  try {
    console.log(chalk.gray('Getting selected email from Mail.app...'));
    
    const email = await getSelectedEmail();
    if (!email) {
      console.error(chalk.red('No email selected in Mail.app'));
      console.error('Select an email in Mail.app and try again');
      process.exit(1);
    }

    console.log(chalk.cyan(`\nFrom: ${email.sender}`));
    console.log(chalk.cyan(`Subject: ${email.subject}`));

    // Extract potential action items
    const actions = extractActionItems(email.content);
    
    if (actions.length > 0) {
      console.log(chalk.yellow('\nPotential action items found:'));
      actions.forEach((action, i) => {
        console.log(chalk.gray(`  ${i + 1}. ${action.substring(0, 80)}...`));
      });
    }

    // Create inbox item with email reference
    const timestamp = new Date().toISOString();
    const id = generateTaskId();
    const filename = `${id}.md`;
    const filePath = path.join(getDataDir('inbox'), filename);

    const metadata = {
      id,
      captured: timestamp,
      status: 'inbox',
      emailSubject: email.subject,
      emailFrom: email.sender,
      emailUrl: email.messageUrl
    };

    let content = `Email: ${email.subject}\nFrom: ${email.sender}\n\n`;
    
    if (actions.length > 0) {
      content += 'Action items:\n';
      actions.forEach(action => {
        content += `- ${action}\n`;
      });
    } else {
      content += email.content.substring(0, 500) + '...';
    }

    await writeMarkdownFile(filePath, metadata, content);
    
    console.log(chalk.green(`\n✓ Captured to inbox: ${filename}`));
    console.log(chalk.gray(`  Email link preserved for reference`));
  } catch (error) {
    console.error(chalk.red('Error capturing email:'), error.message);
    process.exit(1);
  }
}
