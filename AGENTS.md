# AGENTS.md

## Scope

These instructions apply to all coding agents and contributors working in this repository. If a nested `AGENTS.md` exists, follow the nested instructions as well.

## Mandatory Testing Policy

Every code change MUST be covered by automated tests and verified by running those tests before the change is considered complete.

A code change is not complete unless all of the following are true:

- New or changed behavior has corresponding automated test coverage.
- A bug fix includes a regression test that fails without the fix and passes with it.
- The relevant targeted tests pass.
- The full relevant test suite passes.
- Type checking and linting pass when those checks are configured.
- The final handoff reports the exact test commands and their results.

Code includes application code, database migrations, server functions, data-processing scripts, and configuration that changes runtime behavior.

## Required Workflow

1. Identify the behavior being changed and the tests that cover it.
2. Add or update a failing test before or alongside the implementation.
3. Implement the smallest change that makes the test pass.
4. Run the targeted test.
5. Run the full relevant test suite.
6. Run type checking, linting, and other configured quality checks.
7. Report the commands run and the final pass/fail counts.

Do not claim that a change is verified unless the tests were actually executed successfully.

## Test Coverage Expectations

Choose the lowest-level test that gives reliable confidence in the changed behavior:

- Unit tests for utilities, validation schemas, data transformations, progress calculations, quiz logic, and service-layer behavior.
- Component tests for UI interactions, accessibility behavior, loading states, empty states, and error states.
- Integration tests for authentication, artwork and lesson retrieval, favorites, progress updates, admin publishing, and database access rules.
- End-to-end tests for user journeys that cross multiple screens or services.
- Database tests for migrations, row-level security, constraints, and data integrity.

At minimum, test each new behavior and its meaningful success, failure, boundary, and permission paths. Avoid tests that only assert implementation details.

## Definition of Done

A code change is ready for review only when:

- [ ] Automated tests were added or updated.
- [ ] New branches and error paths are covered.
- [ ] The tests fail without the change, where practical, and pass with it.
- [ ] Targeted tests pass.
- [ ] The full relevant test suite passes.
- [ ] Type checking and linting pass when configured.
- [ ] No tests were disabled, skipped, or weakened to obtain a passing result.
- [ ] The final handoff includes the exact commands executed and their results.

## When Tests Cannot Be Run

If tests cannot be run because of a missing environment, service, dependency, or other blocker:

- Still add or update the required tests whenever possible.
- Run every check that is available.
- Clearly report the command that failed or could not run and the reason.
- Do not describe the change as tested or verified.
- Do not leave a code change in a state where the missing test setup is silently ignored.

If the repository has no test setup yet, add the minimal test infrastructure required for the changed code as part of the same change unless an external blocker prevents it.

## Prohibited Practices

- Merging or completing code changes without tests.
- Deleting or skipping tests to make a suite pass.
- Weakening assertions so a broken implementation passes.
- Mocking away the behavior under test.
- Reporting planned or inferred test results instead of actual executed results.

## Non-Code Changes

Documentation-only changes that cannot affect runtime behavior do not require tests. The final handoff should still state that testing was not applicable and why.
