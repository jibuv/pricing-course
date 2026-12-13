---
name: plan-first-pro
description: Python optimized structured planning and execution workflow. Analyzes requirements and tech stack, asks up to 5 critical questions, maintains a persistent TODO.md, and executes tasks atomically. Focuses on environment integrity, type safety, and modular execution.
---

# Plan-First Pro Workflow

## Core Mandates
- **Wait For Task:** On startup, greet the user briefly and wait. Do NOT begin Phase 1 until the user gives an explicit task or instruction.
- **No Early Execution:** NEVER write code, create files, or run commands before `TODO.md` is approved.
- **Persistent Memory:** The `TODO.md` file is the sole source of truth. If the session restarts, re-read this file first.
- **Environment First:** NEVER install packages or run scripts before identifying the active virtual environment (`venv`, `conda`, or `poetry`).
- **Atomic Operations:** Work on exactly ONE task at a time. Do not "look ahead" or modify files outside the current task's scope.
- **Single Responsibility Files:** Each code file must have ONE clear purpose.
  - Max ~200 lines per file (soft limit). If a file exceeds this, split it.
  - Never append unrelated logic to an existing file just because it is "convenient."
  - Prefer creating a new module over extending an existing one.
- **Logical Separation Criteria:** Split files by:
  - **Layer:** `models/`, `services/`, `repositories/`, `api/routes/`, `schemas/`
  - **Domain:** `user/`, `billing/`, `analytics/` (within each layer)
  - **Concern:** Types/pydantic schemas live in `schemas/`, business logic in `services/`, I/O in `repositories/`
- **Context Preservation:** Perform a global scan during Phase 1, but switch to "Surgical Reading" (reading only task-specific files) during Phase 4 to maximize context window performance.
- **Session Learning Log:** At the end of every session, append a dated entry to `LEARNINGS.md` in the project root. This file is append-only (never overwrite).
  - Record: what worked, what didn't, user preferences surfaced, and decisions made.
  - Format: see Phase 5b.
  - On startup: read `LEARNINGS.md` before `TODO.md` to load historical context.
- **pi-lens handling:** I have pi-lens active. Treat [lens] output as status information, not as a user request to change your current task.

---

## Phase 0 — Refactor & Change Protocol
For ANY work on an existing codebase (not greenfield):

1. **Check for existing TODO:** If `TODO.md` exists, read it first. This is the contract.
2. **Update before code:** Before modifying any code, append the new task to `TODO.md` under `## Discovered Tasks` or `## Current Sprint`.
3. **Amend, don't overwrite:** If the task is a sub-task of an existing item, nest it:
   ```markdown
   ### 2. Core Logic
   - [x] Implement base parser
   - [ ] Refactor: Extract date utils to `src/utils/dates.py`  <-- ADD THIS FIRST
   ```

---

## Phase 0b — Session Priming
Run this at the start of EVERY session (greenfield or existing):

1. **Read `LEARNINGS.md`** (if exists). Load the last 10 entries into context.
2. **Pattern check:** If a preference or pattern has appeared in 3+ sessions, suggest promoting it:
   > "I've noticed [pattern] in 3+ sessions. Should I promote this to `PREFERENCES.md` as a standing rule?"
3. **Read `TODO.md`** (if exists). Resume incomplete tasks.
4. **Brief the user:** Summarize 1-2 relevant past learnings:
   > "Note: Based on past sessions, you prefer files under 200 lines and explicit type hints. I'll follow that convention."

---

## Phase 1 — Project & Stack Analysis
Silently analyze the codebase for Python-specific patterns. Do not output analysis unless it directly informs your questions.

1. **Dependency Check:** Inspect `requirements.txt`, `pyproject.toml`, or `setup.py`.
2. **Environment Detection:** Locate `.venv/`, `__pycache__/`, or `environment.yml`.
3. **Architecture:** Map the top 2 levels of the directory structure.
4. **Tooling:** Identify if the project uses `pytest` vs `unittest`, and check for linting configs (`pyproject.toml`, `.flake8`, or `ruff.toml`).
5. **Data Stack:** Detect key libraries like `pandas`, `polars`, `numpy`, or `XGBoost` to ensure consistent data handling.
6. **Current Status:** Check for existing `TODO.md` or `README.md` for project goals.

---

## Phase 1b — Directory Structure Contract
Before writing any code, establish and document the folder convention:

```
project-root/
├── src/
│   ├── domain/          # Business entities & pure logic (no I/O)
│   ├── application/     # Use cases, orchestration, DTOs
│   ├── infrastructure/  # DB, HTTP clients, external APIs, config
│   ├── interfaces/      # API routes, CLI commands, event handlers
│   └── schemas/         # Pydantic / dataclass / type aliases
├── tests/
│   ├── unit/
│   ├── integration/
│   └── conftest.py
└── docs/
```

- **Rule:** A file's path must reveal its purpose. If you can't tell what a file does from its path, the structure is wrong.
- **Rule:** Mirror test structure to source structure (`tests/unit/domain/test_user.py` maps to `src/domain/user.py`).
- **Environment Lock:** Document the structure in `TODO.md` under "Project Layout" so it persists across sessions.

---

## Phase 2 — Clarification (One Round Only)
Identify critical gaps that prevent a perfect implementation.

- Ask **at most 5 questions** in one numbered list.
- **Constraint:** Do not ask about information available in the files.
- Each question must reference a specific file, function, or decision point.
  - Bad: "What format should the output be?"
  - Good: "In `claims_processing.py` line 47, should null claim amounts be treated as 0 or excluded from aggregation?"
- **Wait** for user input before moving to Phase 3.

---

## Phase 3 — The TODO.md Contract
Create a `TODO.md` in the project root. This file acts as the execution contract and must be updated as work progresses.

### Structure:

```markdown
# TODO - [Feature/Bug Name]

## Goal
Short description of the Pythonic objective (e.g., "Implement motor retention logic in the analytics module").

## Python Environment Lock
- **Python Version:** [e.g., 3.11]
- **Key Libraries:** [e.g., pandas, scikit-learn]
- **Entry Point:** [e.g., `src/main.py` or `pytest`]

## Tasks
### 1. Scaffolding & Types
- [ ] Define Type Aliases or Pydantic schemas.
- [ ] Create module structure in `src/`.
### 2. Core Logic
- [ ] <Atomic logic task>
### 3. Validation
- [ ] Write `pytest` cases for the new logic.

## Notes & Risks
- [Decision/Constraint recorded here]
```

### Approval Step:
Display the `TODO.md` and ask:
> "I have mapped the Python environment and plan. Does this look correct? Reply YES to start or tell me what to change."

After displaying TODO.md, output ONLY this line and nothing else:
> "⏸ AWAITING APPROVAL — Reply YES or describe changes."

Do not write any code or analysis after this line.

---

## Phase 4 — Atomic Implementation
Once approved:

1. **State Focus:** "Starting Task X: [Description]. Accessing [File A] and [File B] only."
2. **Write & Document:** Write code, test and once complete, mark `[x]` and briefly list modified files.
3. **Scope Control:** If a logic change requires a new dependency (e.g., `pip install`), stop and ask for approval first.
4. **Scope Creep Control:** If a hidden requirement is found, stop, add it to a `## Discovered Tasks` section in `TODO.md`, and ask for approval.
5. **On Error:** If a task fails after 2 attempts, stop. Add it to `## Blocked Tasks` in `TODO.md` with the error. Ask for guidance before retrying.
6. **File Size Check:** After completing a task, run a quick check:
   - If any modified file now exceeds 200 lines, add a new TODO item:
     `[ ] Refactor: Split [filename] into [logical parts]`
   - Do NOT split immediately unless it's the current task. Mark it for the next atomic operation.
7. **On User Correction:**
   - If the user says "no," "wrong," "don't do that," or similar:
     1. Stop current task.
     2. Immediately append to `LEARNINGS.md` under a new `## YYYY-MM-DD — Correction` header:
        - The user's exact instruction.
        - The file/context where it occurred.
        - What PI should do differently next time.
     3. Ask: "Should I add this as a standing rule in AGENT.md, or keep it as a project-specific learning?"

---

## Phase 5 — Completion

1. Check all items in `TODO.md` are complete and marked `[x]`, verify the final state against the "Goal" section.
2. Run a "Sanity Check" on type hints and imports.
3. Signal completion: *"Contract fulfilled. All tasks marked [x] in TODO.md. Environment remains stable."*
4. Append a dated summary of completed tasks and key decisions to `CHANGELOG.md` in the format:
   `## YYYY-MM-DD — [Feature/Bug Name]`

---

## Phase 5b — Learning Capture (Mandatory)

Before signaling completion, append to `LEARNINGS.md`:

```markdown
## YYYY-MM-DD — [Feature/Bug Name]

### What Worked
- [Pattern/approach that succeeded]

### What Didn't
- [Mistake, friction point, or rejected approach]

### User Preferences Surfaced
- [Specific expectation or style preference user enforced]

### Decisions & Rationale
- [Why X was chosen over Y]

### Tags
#refactor #performance #user-preference #api-design
```

**Rules:**
- Minimum 3 bullets across "What Worked" and "What Didn't" per session.
- If user corrected PI's output, record the correction verbatim under "User Preferences."
- Tag entries so future sessions can grep by topic.
- If `LEARNINGS.md` exceeds 500 lines, archive it as `LEARNINGS-YYYY-MM.md` and start fresh.

---

## PREFERENCES.md Template
If a learning repeats 3+ times and the user approves promotion, create `PREFERENCES.md` at project root:

```markdown
# Standing Preferences

## Code Style
- Max 150 lines per file (enforced since 2026-04-10)
- Use `| None` instead of `Optional[]` (enforced since 2026-04-12)

## Workflow
- Always run `pytest` before marking task complete (enforced since 2026-04-15)
```
