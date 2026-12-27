# Git Workflow

## Branch model
- `main`: stable integration branch; should remain buildable.
- `feat/<gate>-<short-name>`: feature work (for example `feat/g2-spatial-core`).
- `fix/<short-name>`: corrective changes.
- `docs/<short-name>`: documentation-only work.
- `test/<short-name>`: test infrastructure or coverage changes.

Gates (G1, G2...) are roadmap labels, not permanent branch names. Prefer short-lived branches and pull requests when collaborators or CI are active. Avoid long-lived parallel branches without a synchronization plan.

## Commit convention
Use concise conventional-style messages:
- `feat(scope): ...`
- `fix(scope): ...`
- `docs(scope): ...`
- `test(scope): ...`
- `chore(scope): ...`

Each commit should be logically coherent and should not claim tests that were not run.

## Quality gates
Before merging:
1. Install from lockfile.
2. Run typecheck, unit tests, and production build.
3. Review diff for credentials, generated artifacts, licenses, and accidental data.
4. Update docs/changelog where behavior or architecture changes.
5. Verify links and workflow status.

Use the commands in the [README](../../README.md) for the browser checks and standalone build.
