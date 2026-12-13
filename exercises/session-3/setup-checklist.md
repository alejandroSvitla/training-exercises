# Setup Checklist

Run through these checks to verify your environment is ready:

- [x] `git --version` → v2.x+
- [x] `node --version` → v18+
- [x] `claude --version` → Latest
- [x] `npm install` → No errors
- [x] `npm run dev` → App loads at http://localhost:3000
- [x] Dashboard page shows service requests and technicians
- [x] Claude Workflow plugin installed
- [x] `claude claude-workflow:setup` completed
- [x] `.claude/commands/` directory has 29+ files
- [x] `.claude/agents/` directory has 10+ files
- [x] `CLAUDE.md` exists and is customized
- [x] GitHub MCP configured in `.claude/settings.json`
- [x] `claude claude-workflow:status` shows "Full Setup"
- [x] `/StartSession` runs without errors
- [x] `docs/planning/session-state.json` exists after first session
