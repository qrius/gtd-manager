import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
});

/**
 * Parse natural language input into structured task data
 */
export async function parseInput(text) {
  const prompt = `Analyze this task capture and extract structured information:

"${text}"

Return JSON with:
- type: "task", "project", or "idea"
- title: clear action-oriented title
- contexts: array of contexts (@home, @computer, @phone, etc)
- dueDate: ISO date if mentioned, else null
- isProject: true if multiple steps needed
- subtasks: array of subtask titles if project

Return only valid JSON, no explanation.`;

  const message = await client.messages.create({
    model: 'claude-3-5-sonnet-20241022',
    max_tokens: 1024,
    messages: [{ role: 'user', content: prompt }]
  });

  const responseText = message.content[0].text;
  return JSON.parse(responseText);
}

/**
 * Suggest task breakdown for complex items
 */
export async function suggestBreakdown(text) {
  const prompt = `Break down this task into concrete next actions:

"${text}"

Return JSON array of action titles. Each should be a clear, single-step action.
Return only valid JSON array, no explanation.`;

  const message = await client.messages.create({
    model: 'claude-3-5-sonnet-20241022',
    max_tokens: 1024,
    messages: [{ role: 'user', content: prompt }]
  });

  const responseText = message.content[0].text;
  return JSON.parse(responseText);
}

/**
 * Infer contexts from task description
 */
export function inferContexts(text) {
  const contextMap = {
    call: ['@phone'],
    email: ['@computer'],
    buy: ['@shopping'],
    meeting: ['@calendar'],
    write: ['@computer'],
    code: ['@computer'],
    research: ['@computer'],
    read: ['@anywhere']
  };

  const lowerText = text.toLowerCase();
  const contexts = new Set();

  for (const [keyword, contextList] of Object.entries(contextMap)) {
    if (lowerText.includes(keyword)) {
      contextList.forEach(c => contexts.add(c));
    }
  }

  return Array.from(contexts);
}
