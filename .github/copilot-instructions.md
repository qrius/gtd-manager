# GTD Manager - AI Agent Instructions

## Communication Style
- Use direct, matter-of-fact tone without enthusiasm markers
- No exclamation marks (except in code), emojis, or congratulatory language
- Avoid phrases like "Great question", "Sure", "Happy to help", "Let's dive in"
- Point out mistakes directly without softening language
- Get straight to the answer or solution
- Keep responses calm, professional, and concise

## Project Overview
AI-powered task management system with natural language capture and Apple ecosystem integration. Markdown-based storage with bi-directional sync to Apple Mail and Reminders.

## Architecture

### Core Components
- **CLI Interface**: Primary user interaction via command-line tools
- **Natural Language Processor**: Parse user input into structured tasks/projects/ideas via Claude API
- **Markdown Store**: File-based storage in `projects/`, `tasks/`, `inbox/` directories
- **Apple Integrations**: Sync layer for Mail.app and Reminders.app via AppleScript/JXA
- **AI Context System**: Claude maintains project context across CLI sessions using markdown files

### Data Flow
1. User input (natural language) → AI parser → structured data
2. Structured data → markdown files (source of truth)
3. Markdown → sync engine → Apple Reminders/Calendar
4. Apple changes → webhook/polling → update markdown

## File Structure Conventions

### Markdown Format
Projects use frontmatter + hierarchical tasks:
```markdown
---
id: proj-20251127-001
title: "Launch Marketing Campaign"
status: active
created: 2025-11-27
---

## Overview
Brief project description

## Tasks
- [ ] #task-001 Define target audience @planning
  - [ ] #subtask-001-a Research demographics
  - [ ] #subtask-001-b Create personas
- [x] #task-002 Setup email automation @computer
```

### Directory Structure
- `inbox/` - Unprocessed natural language captures
- `projects/` - Multi-step outcomes with task hierarchies
- `tasks/` - Standalone next actions
- `ideas/` - Someday/maybe items
- `archive/` - Completed items

### Metadata Conventions
- Task IDs: `#task-YYYYMMDD-NNN` (e.g., `#task-20251127-001`)
- Context tags: `@context` (e.g., `@home`, `@computer`, `@phone`)
- Status: `[ ]` pending, `[x]` complete, `[~]` waiting, `[?]` someday

## Apple Integration Patterns

### Reminders Sync
- Each markdown task → Apple Reminder with notes field containing task ID
- Use reminder URL scheme for deep linking back to markdown
- Bidirectional sync: changes in either system update the other
- Map contexts to Reminder lists (e.g., `@home` → "Home" list)

### Mail Integration
- Forward emails to create tasks with `cmd+shift+t` workflow
- Extract action items from email body using AI
- Link task markdown to original email via `message://` URL
- Store email metadata in task frontmatter

### Calendar Sync
- Tasks with due dates/times → Calendar events
- Project milestones → all-day events
- Use Calendar alerts for reminders

## Natural Language Processing

### Input Patterns
Recognize common phrases:
- "Remind me to..." → task with reminder
- "Project: ..." → new project
- "Idea: ..." → someday/maybe
- "When I'm at..." → context tag
- "by Friday" / "next week" → due date parsing

### AI Assistant Guidelines
- Infer context from content (e.g., "call" → `@phone`, "email" → `@computer`)
- Extract projects from multi-step descriptions
- Suggest task breakdowns for complex requests
- Auto-categorize inbox items during processing

## Development Workflows

### CLI Commands
```bash
# Capture quick task/idea
gtd capture "Remind me to call dentist @phone"

# Process inbox with AI assistance
gtd process

# Sync to Apple ecosystem
gtd sync

# Review projects and tasks
gtd review

# Watch mode for live sync
gtd watch
```

### AI Integration
- Use Claude API for natural language processing
- Claude can read/write markdown files directly while you work in VS Code
- Context is preserved in markdown - Claude can assist across multiple projects by reading the file structure
- Set `ANTHROPIC_API_KEY` environment variable for CLI AI features

### Testing Apple Integrations
- Use sandbox Apple ID for testing Reminders/Calendar
- Mock AppleScript calls in unit tests
- Test sync conflicts (simultaneous edits in markdown + Apple)

## Key Principles
- Markdown files are the source of truth, not Apple data
- Never lose user input - capture everything to inbox first
- AI should suggest, not auto-complete without confirmation
- Keep sync fast (<2s) for real-time feel
- Graceful degradation when offline (queue sync operations)
- CLI design: simple commands, minimal flags, pipe-friendly output
- Claude integration: stateless API calls, all context from markdown files

## Tech Stack (Flexible)
- **Runtime**: Node.js/Bun (or Python - TBD based on implementation needs)
- **AI**: Claude API (Anthropic)
- **Apple Automation**: AppleScript/JXA via `osascript` command
- **Markdown Parsing**: gray-matter (frontmatter) + unified/remark (content)
- **CLI Framework**: commander.js or yargs (or Python click/typer)
