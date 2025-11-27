# GTD Manager

AI-powered task management system with natural language capture and Apple ecosystem integration.

## Setup

```bash
npm install
npm link  # Makes 'gtd' command available globally
```

## Usage

```bash
# Capture tasks in natural language
gtd capture "Remind me to call dentist tomorrow @phone"

# Process inbox items with AI assistance
gtd process

# Sync to Apple Reminders
gtd sync

# Review projects and tasks
gtd review
```

## Configuration

Set your Claude API key:
```bash
export ANTHROPIC_API_KEY=your_key_here
```

## Directory Structure

- `inbox/` - Unprocessed captures
- `projects/` - Multi-step projects
- `tasks/` - Standalone next actions
- `ideas/` - Someday/maybe items
- `archive/` - Completed items
