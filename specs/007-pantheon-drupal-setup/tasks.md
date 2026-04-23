# Tasks: Pantheon Drupal Setup & Deployment

**Feature**: 007-pantheon-drupal-setup  
**Branch**: `007-pantheon-drupal-setup`  
**Input**: Design documents from `specs/007-pantheon-drupal-setup/`  
**Prerequisites**: plan.md (Pantheon deployment workflow), spec.md (4 user stories), quickstart.md (10-step deployment guide), research.md (technology decisions)

**Tests**: Playwright E2E tests are REQUIRED per Constitutional Principle VII (Test Coverage - NON-NEGOTIABLE). All acceptance scenarios from spec.md must be covered by automated tests.

**Organization**: Tasks are organized by user story (P1, P1, P2, P3) with foundational prerequisites. Each user story can be implemented and tested independently.

---

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3, US4)
- Include exact file paths and clear acceptance criteria

---

## Phase 1: Setup (Prerequisites & Planning)

**Purpose**: Verify prerequisites and prepare for deployment

- [ ] T001 Verify Pantheon site exists with Professional tier plan and Git repository is accessible
- [ ] T002 Verify local DDEV environment has Drupal 11 fully installed and functional
- [ ] T003 Verify SSH keys are configured for Pantheon access (`ssh-add -l` should list your key)
- [ ] T004 Verify Git repository has `develop` branch as primary and is up-to-date
- [ ] T005 Read quickstart.md end-to-end and understand the 10-step deployment workflow
- [ ] T006 Set up local environment variables for Pantheon Terminus CLI (PANTHEON_MACHINE_TOKEN)

**Checkpoint**: Prerequisites verified, developer ready to begin user story implementation

---

## Phase 2: Foundational (Shared Infrastructure)

**Purpose**: Create test infrastructure required for all user stories

### Playwright Test Setup (Constitutional Requirement)

- [x] T007 Create test structure: `tests/pantheon-deployment.spec.ts` for anonymous tests (homepage, navigation)
- [x] T008 Create test structure: `tests/pantheon-deployment.admin.spec.ts` for authenticated tests (admin access, content creation)
- [x] T009 [P] Set up Playwright fixtures for Pantheon dev environment base URL and test data
- [x] T010 [P] Configure Playwright config for Pantheon site URL (baseURL = https://dev-[site-id].pantheonsite.io)
- [x] T011 Create test helper utilities for Pantheon-specific assertions (backup verification, environment variable validation)

### Documentation Structure

- [x] T012 Create `PANTHEON_DEPLOYMENT.md` in project root with table of contents skeleton (10 sections for 10 deployment steps)

**Checkpoint**: Test infrastructure and documentation structure ready; all user stories can now implement independently

---

## Phase 3: User Story 1 - Deploy Codebase to Pantheon via Git (Priority: P1)

**Goal**: Push the complete Lunar Archive Initiative codebase to Pantheon's Git repository so Pantheon has all code ready for Drupal installation.

**Independent Test**: Can be fully tested by verifying all theme files, modules, config, and composer.lock are present on Pantheon and match the local repository. User Story 2 can proceed once this story is complete.

### Playwright Tests for User Story 1

> **Test-Driven Development**: Write tests first, ensure they FAIL before implementation

- [ ] T013 [US1] Test Git remote: Verify `pantheon` remote is configured with correct URL format in `tests/pantheon-deployment.spec.ts`
- [ ] T014 [US1] Test code push success: Verify all commits are visible in Pantheon Git history after push
- [ ] T015 [US1] Test theme files: Verify `public_html/themes/custom/lunar_archive_initiative/` exists on Pantheon with all components
- [ ] T016 [US1] Test custom modules: Verify `public_html/modules/custom/` exists with all module files
- [ ] T017 [US1] Test config: Verify `config/sync/` directory exists with all YAML configuration files
- [ ] T018 [US1] Test dependencies: Verify `composer.lock` is present on Pantheon

### Implementation for User Story 1

#### Step 1: Git Remote Configuration (Quickstart §1)

- [ ] T019 [US1] Get Pantheon Git URL from dashboard → Connection Info tab
- [ ] T020 [US1] Configure Git remote: `git remote add pantheon <pantheon-git-url>` from project root
- [ ] T021 [US1] Verify Git remote: `git remote -v` should list both `origin` and `pantheon` remotes
- [ ] T022 [US1] Test SSH connection: `git ls-remote pantheon` should succeed without password prompt; if fails, verify SSH keys with `ssh-add -l`

#### Step 2: Push Codebase (Quickstart §2)

- [ ] T023 [US1] Push develop branch to Pantheon master: `git push pantheon develop:master` (this triggers Composer install and theme build on Pantheon)
- [ ] T024 [US1] Monitor deployment: Wait for Pantheon dashboard to show "Build Successful" status (2-5 minutes)
- [ ] T025 [US1] Verify commits on Pantheon: `git log pantheon/master --oneline -5` should show recent commits matching local history
- [ ] T026 [US1] Verify theme files on Pantheon: Navigate to Pantheon Code tab and confirm `themes/custom/lunar_archive_initiative/` is present
- [ ] T027 [US1] Verify custom modules on Pantheon: Navigate to Pantheon Code tab and confirm `modules/custom/` directory is present
- [ ] T028 [US1] Verify configuration on Pantheon: Navigate to Pantheon Code tab and confirm `config/sync/` directory with YAML files is present
- [ ] T029 [US1] Verify dependencies on Pantheon: SSH to Pantheon and run `terminus ssh [site-id].dev -- ls vendor/` to verify Composer install completed

### Verification for User Story 1

- [ ] T030 [US1] Run Playwright tests: `npx playwright test tests/pantheon-deployment.spec.ts` should pass (tests verify Git remote, commits visible, files present)
- [ ] T031 [US1] Verify all tests pass before proceeding to User Story 2

**Checkpoint**: Codebase is fully deployed to Pantheon via Git. User Story 2 (Drupal installation) can now begin.

---

## Phase 4: User Story 2 - Install Drupal on Pantheon & Configure Environment (Priority: P1)

**Goal**: Complete Drupal 11 installation on Pantheon dev environment with all required modules enabled and database connected.

**Independent Test**: Can be tested by accessing Drupal admin dashboard, verifying homepage renders, confirming database connection, and that creating/saving content works. User Story 3 can proceed once installation complete.

### Playwright Tests for User Story 2

> **Test-Driven Development**: Write tests first, ensure they FAIL before implementation

- [ ] T032 [US2] Test homepage loads: Verify `https://dev-[site-id].pantheonsite.io` returns 200 status and renders without Drupal install screen
- [ ] T032 [US2] Test admin access: Verify `/admin` is accessible and shows Drupal admin dashboard (not 403 forbidden)
- [ ] T033 [US2] Test one-click login: Verify Pantheon one-click login works via `terminus drush [site-id].dev -- user:information`
- [ ] T034 [US2] Test theme active: Verify `lunar_archive_initiative` theme is active (check Drupal Appearance settings)
- [ ] T035 [US2] Test modules enabled: Verify required modules are enabled (Webform, Canvas XB, Views, custom modules) via `drush pm:list`
- [ ] T036 [US2] Test database connected: Verify `drush status` shows database connection successful and Drupal installed
- [ ] T037 [US2] Test content persistence: Create a test node, verify it's saved to database and visible on frontend (Tests create, read, delete operations)

### Implementation for User Story 2

#### Step 3: Drupal Installation (Quickstart §3)

- [ ] T038 [US2] Access Pantheon dashboard Development environment
- [ ] T039 [US2] Click "Visit Development Site" button
- [ ] T040 [US2] Pantheon detects Drupal not installed and displays installer form
- [ ] T041 [US2] Fill installation form: Site name = "Lunar Archive Initiative", Admin email = your email, Admin password = secure password
- [ ] T042 [US2] Click "Install" button and monitor installation progress (2-5 minutes expected)
- [ ] T043 [US2] Verify installation completes without errors by checking dashboard status message

#### Step 4: Import Drupal Configuration (Quickstart §4)

- [ ] T044 [US2] SSH to Pantheon dev environment: `terminus ssh [site-id].dev`
- [ ] T045 [US2] Import Drupal configuration: `drush config:import --yes` (imports all YAML from `config/sync/`)
- [ ] T046 [US2] Clear caches: `drush cache:rebuild` (ensures all modules/config changes take effect)
- [ ] T047 [US2] Verify config imported: `drush status` should show all modules in enabled section matching `config/sync/core.extension.yml`
- [ ] T048 [US2] Verify theme active: `drush theme:list` should show `lunar_archive_initiative` as active (marked with [✓])
- [ ] T049 [US2] Verify all required modules enabled: `drush pm:list --status=enabled | grep -E "webform|canvas|views|blog|vault"` should list all custom modules

#### Step 5: Verification (Quickstart §5)

- [ ] T050 [US2] Visit Pantheon dev site homepage: Should load in <2 seconds with navigation, footer, hero section visible
- [ ] T051 [US2] Visit admin panel: `https://dev-[site-id].pantheonsite.io/admin` should be accessible without login redirect
- [ ] T052 [US2] Create test node: In admin, create a test blog post with title, body, featured image
- [ ] T053 [US2] Verify content saved: Confirm test node appears in Drupal backend (/admin/content) and on blog page
- [ ] T054 [US2] Verify no critical errors: `drush status` should show no critical messages; check error logs for fatal errors

### Verification for User Story 2

- [ ] T055 [US2] Run Playwright tests: `npx playwright test --project=setup` (creates authenticated session) then `npx playwright test --project=admin tests/pantheon-deployment.admin.spec.ts` should pass
- [ ] T056 [US2] Verify all tests pass before proceeding to User Story 3

**Checkpoint**: Drupal is fully installed and configured on Pantheon dev environment. User Story 3 (environment setup and backups) can now begin.

---

## Phase 5: User Story 3 - Set Up Environment-Specific Configuration & Backups (Priority: P2)

**Goal**: Ensure Drupal cache/debug settings are correctly configured per environment (dev/test/live) and verify automated backups are running.

**Independent Test**: Can be tested by verifying environment-specific settings are applied correctly (cache disabled on dev, enabled on live), backups complete automatically, and error logs are captured in Pantheon dashboard. User Story 4 can proceed once verification complete.

### Playwright Tests for User Story 3

> **Test-Driven Development**: Write tests first, ensure they FAIL before implementation

- [ ] T057 [US3] Test cache disabled on dev: Verify `system.performance.cache.page.max_age = 0` via drush config:get
- [ ] T058 [US3] Test debug enabled on dev: Verify `system.logging.error_level = verbose` on dev environment
- [ ] T059 [US3] Test cache enabled on live: Verify `system.performance.cache.page.max_age > 0` on live environment (after promotion)
- [ ] T060 [US3] Test debug disabled on live: Verify `system.logging.error_level = some` on live environment
- [ ] T061 [US3] Test backup exists: Verify at least one backup appears in Pantheon Backups tab with status "Completed"
- [ ] T062 [US3] Test backup age: Verify backup creation timestamp is within last 24 hours
- [ ] T063 [US3] Test error logging: Create an intentional error (e.g., access non-existent page as anonymous), verify error appears in Pantheon Logs tab within 5 minutes
- [ ] T064 [US3] Test log retention: Verify logs are accessible in Pantheon dashboard (default 30-day retention)

### Implementation for User Story 3

#### Step 6: Environment-Specific Configuration (Quickstart §6-7)

- [ ] T065 [US3] SSH to dev environment: `terminus ssh [site-id].dev`
- [ ] T066 [US3] Disable page cache on dev: `drush config:set system.performance cache.page.max_age 0`
- [ ] T067 [US3] Enable verbose logging on dev: `drush config:set system.logging error_level verbose`
- [ ] T068 [US3] Disable render cache on dev: `drush config:set system.performance cache.page.use_internal_cache false`
- [ ] T069 [US3] Clear caches to apply config: `drush cache:rebuild`
- [ ] T070 [US3] SSH to live environment: `terminus ssh [site-id].live`
- [ ] T071 [US3] Enable page cache on live: `drush config:set system.performance cache.page.max_age 600`
- [ ] T072 [US3] Disable verbose logging on live: `drush config:set system.logging error_level some`
- [ ] T073 [US3] Enable render cache on live: `drush config:set system.performance cache.page.use_internal_cache true`
- [ ] T074 [US3] Clear caches to apply config: `drush cache:rebuild`
- [ ] T075 [US3] Export config changes: From local DDEV, run `ddev drush config:export --yes`
- [ ] T076 [US3] Commit config changes: `git add config/sync/system.performance.yml config/sync/system.logging.yml && git commit -m "feat(drupal): environment-specific cache and debug settings"`
- [ ] T077 [US3] Push config changes to Pantheon: `git push pantheon develop:master` (updates config on all environments)

#### Step 7: Verify Backups (Quickstart §8)

- [ ] T078 [US3] Navigate to Pantheon dashboard → Development environment → Backups tab
- [ ] T079 [US3] Verify "Automated Backups" schedule is enabled (should show daily frequency)
- [ ] T080 [US3] Wait for automatic backup to complete (if not already present; first backup may take 1-2 hours) or manually trigger: Click "Create Backup"
- [ ] T081 [US3] Verify backup status shows "Completed" (not "Pending" or "Failed")
- [ ] T082 [US3] Record backup ID and timestamp for reference
- [ ] T083 [US3] Verify backup file size is reasonable (database + files compressed; typically 100MB-1GB depending on content)

#### Step 8: Verify Error Logging (Quickstart §5.1)

- [ ] T084 [US3] Navigate to Pantheon dashboard → Logs tab
- [ ] T085 [US3] Verify logs are being captured (should see recent entries from Drupal watchdog)
- [ ] T086 [US3] Create a test error by accessing a non-existent page (`/nonexistent-page`) as anonymous user
- [ ] T087 [US3] Wait 5 minutes and refresh Pantheon Logs tab
- [ ] T088 [US3] Verify 404 error appears in Pantheon logs with timestamp within 5 minutes of creation
- [ ] T089 [US3] Verify log includes Drupal-standard fields (severity, timestamp, module, message)

### Verification for User Story 3

- [ ] T090 [US3] Run Pantheon environment verification: `terminus drush [site-id].live -- config:get system.performance` should return cache enabled
- [ ] T091 [US3] Run Pantheon environment verification: `terminus drush [site-id].dev -- config:get system.performance` should return cache disabled
- [ ] T092 [US3] Run Playwright tests: `npx playwright test tests/pantheon-deployment.spec.ts` should pass environment verification tests
- [ ] T093 [US3] Verify all tests pass before proceeding to User Story 4

**Checkpoint**: All environments are configured with correct cache/debug settings and backups are running automatically. User Story 4 (documentation and team access) can now begin.

---

## Phase 6: User Story 4 - Document Deployment Workflow & Team Access (Priority: P3)

**Goal**: Create comprehensive deployment documentation and configure team member access to Pantheon environments.

**Independent Test**: Can be tested by having another team member follow the documentation and successfully perform a code deploy to dev environment. This ensures the guide is complete and accurate.

### Playwright Tests for User Story 4

> **Test-Driven Development**: Write tests first, ensure they FAIL before implementation

- [ ] T094 [US4] Test team member dashboard access: Verify another user can log into Pantheon and see the site environments
- [ ] T095 [US4] Test team member can view logs: Verify team member with Developer role can access Pantheon Logs tab
- [ ] T096 [US4] Test team member can view backups: Verify team member with Developer role can access Pantheon Backups tab
- [ ] T097 [US4] Test documentation completeness: Verify documentation covers all 10 deployment steps with clear examples
- [ ] T098 [US4] Test documentation clarity: Follow guide as a fresh developer and confirm no steps require external knowledge

### Implementation for User Story 4

#### Step 9: Team Access Configuration (Quickstart §9)

- [ ] T099 [US4] Access Pantheon dashboard → Site Settings → Team tab
- [ ] T100 [US4] Add team member by email: Click "Add Team Member" and enter developer email address
- [ ] T101 [US4] Assign role: Select "Developer" role (allows code deployment to dev, read-only on test/live)
- [ ] T102 [US4] Send invitation: Pantheon sends email invitation to team member
- [ ] T103 [US4] Verify team member accepts invitation: Confirm team member receives and accepts email invitation
- [ ] T104 [US4] Verify team member can access site: Team member logs into Pantheon dashboard and confirms site is visible
- [ ] T105 [US4] Set environment-specific permissions (optional): For more restrictive access, use Terminus CLI: `terminus site:team:add [site-id] [email] developer`

#### Step 10: Create Comprehensive Documentation (Quickstart §10 → PANTHEON_DEPLOYMENT.md)

- [ ] T106 [US4] Document Prerequisites section in `PANTHEON_DEPLOYMENT.md`: Pantheon account, site created, Professional plan, Terminus CLI, SSH keys, Git access, Drupal site functional
- [ ] T107 [US4] Document Section 1 (Git Configuration): Add `git remote add pantheon`, `git remote -v`, SSH verification steps with examples
- [ ] T108 [US4] Document Section 2 (Code Push): Add `git push pantheon develop:master`, deployment monitoring, verification steps
- [ ] T109 [US4] Document Section 3 (Drupal Installation): Add web installer steps and drush alternative with exact commands
- [ ] T110 [US4] Document Section 4 (Configuration Import): Add `drush config:import`, cache clear, module verification steps
- [ ] T111 [US4] Document Section 5 (Verification): Add manual testing checklist (homepage, admin, forms, Canvas pages)
- [ ] T112 [US4] Document Section 6 (Promotion to Test): Add `git push pantheon develop:test`, clone from dev instructions
- [ ] T113 [US4] Document Section 7 (Environment Configuration): Add cache/debug setting commands for each environment with exact drush commands
- [ ] T114 [US4] Document Section 8 (Backup Verification): Add steps to access Pantheon Backups tab, manual backup creation, test restore process
- [ ] T115 [US4] Document Section 9 (Team Access): Add steps to add team members via dashboard, role assignments, Terminus CLI alternative
- [ ] T116 [US4] Document Troubleshooting section: Include common issues (Git push fails, installation fails, config import fails, slow homepage, test failures) with recovery steps
- [ ] T117 [US4] Include command reference: Add quick-reference table of all Pantheon Terminus and drush commands used throughout workflow
- [ ] T118 [US4] Include links to external references: Pantheon dashboard, Pantheon docs, Drupal docs, Playwright docs

#### Documentation Quality Assurance

- [ ] T119 [US4] Review documentation for clarity: Read through end-to-end and verify no steps require external knowledge or prior assumptions
- [ ] T120 [US4] Test documentation with fresh developer: Have another team member follow guide exactly as written and complete deployment (this tests accuracy)
- [ ] T121 [US4] Verify all command examples are copy-paste ready: Ensure all commands include proper placeholders like `[site-id]` with clear instructions
- [ ] T122 [US4] Update CLAUDE.md: Add Pantheon deployment workflow section with key commands for future Claude Code interactions
- [ ] T123 [US4] Add documentation link to README: Update project README with link to `PANTHEON_DEPLOYMENT.md`

### Verification for User Story 4

- [ ] T124 [US4] Verify documentation accessibility: `cat PANTHEON_DEPLOYMENT.md` returns complete 10-section guide with examples
- [ ] T125 [US4] Verify team member access: Confirm at least one additional team member has Developer role access
- [ ] T126 [US4] Verify team member can deploy: Have team member follow documentation and successfully push code to dev environment
- [ ] T127 [US4] Run Playwright tests: `npx playwright test tests/pantheon-deployment.spec.ts` should pass team access verification tests
- [ ] T128 [US4] Verify all tests pass before merge

**Checkpoint**: Complete deployment documentation is available and team members have been granted appropriate access. Feature is ready for launch.

---

## Phase 7: Polish & Final Verification

**Purpose**: Cross-cutting concerns and final checks before merge

### Test Coverage & Quality

- [ ] T129 Run full Playwright test suite: `npx playwright test --project=setup && npx playwright test` (all projects: chromium, firefox, webkit, Mobile Chrome)
- [ ] T130 Verify all tests pass: `npx playwright test --reporter=html` and verify 100% pass rate across all user stories
- [ ] T131 Verify Constitution Principle VII compliance: All 4 user story acceptance scenarios are covered by automated tests

### Code & Documentation Quality

- [ ] T132 [P] Format code: `npm run format` in theme directory to ensure Prettier compliance
- [ ] T133 [P] Review Drupal configuration: Verify all `config/sync/` YAML files are valid and complete
- [ ] T134 [P] Verify no uncommitted changes: `git status` should show clean working directory
- [ ] T135 Verify CLAUDE.md is updated: Check that Pantheon deployment is documented in CLAUDE.md for future reference

### Final Verification

- [ ] T136 Verify homepage load time <2 seconds on dev: `curl -w '@curl-format.txt' -o /dev/null -s https://dev-[site-id].pantheonsite.io`
- [ ] T137 Verify no critical Drupal errors: `terminus ssh [site-id].dev -- drush status` should show no errors
- [ ] T138 Verify backups are automated: Navigate to Pantheon Backups tab and confirm daily schedule is active
- [ ] T139 Verify error logging works: Check Pantheon Logs tab for recent watchdog entries
- [ ] T140 Create final verification checklist document: Create `PANTHEON_DEPLOYMENT_VERIFIED.md` noting: date, verifier name, all user story tests passed, environments verified, team access confirmed

### Ready for Launch

- [ ] T141 Create final commit: `git commit -m "feat(pantheon): complete pantheon deployment setup with all 4 user stories, tests, and documentation"`
- [ ] T142 Push to Pantheon: `git push pantheon develop:master`
- [ ] T143 Verify final push: `git log pantheon/master --oneline -1` should show commit from T141
- [ ] T144 Merge to develop/main: Create PR, verify all tests pass in CI/CD, merge when approved

**Checkpoint**: All tests pass, documentation complete, team access configured, feature ready for production launch.

---

## Task Execution Order & Dependencies

### Recommended Execution Flow

**Phase 1: Setup** (Prerequisites - must complete first)
- T001-T006: 1-2 hours
- Prerequisite for all other phases

**Phase 2: Foundational** (Test Infrastructure - must complete before user stories)
- T007-T012: 2-3 hours (parallel T007-T008, T009-T010-T011)
- Prerequisite for all user story phases

**Phase 3: User Story 1** (Git Deployment - P1, blocking for US2)
- T013-T031: 3-4 hours (parallel T019-T022 for Git config, T023-T029 for push)
- Prerequisite for User Story 2

**Phase 4: User Story 2** (Drupal Installation - P1, blocking for US3)
- T032-T056: 4-5 hours (sequential T038-T049 for install, T050-T054 for verification)
- Prerequisite for User Story 3

**Phase 5: User Story 3** (Environment Configuration - P2, blocking for US4)
- T057-T093: 2-3 hours (parallel T065-T077 for cache settings, T078-T088 for backups)
- Prerequisite for User Story 4

**Phase 6: User Story 4** (Documentation - P3, independent after US3)
- T094-T128: 3-4 hours (parallel T106-T118 for documentation sections)
- Can proceed immediately after US3

**Phase 7: Polish** (Final Verification)
- T129-T144: 1-2 hours (parallel T132-T134-T135 for code quality)
- Final step before merge

### Parallelization Opportunities

Within each phase, the following tasks can run in parallel:

- **Phase 2**: T007-T008 (create test files), T009-T010-T011 (set up fixtures and config)
- **Phase 3**: T019-T022 (Git config) while T013-T018 (tests) are being written
- **Phase 4**: T032-T037 (tests) written first, T038-T049 (implementation) once tests fail
- **Phase 5**: T057-T064 (tests) and T065-T089 (implementation) can overlap; backup and logging verification (T078-T089) can run simultaneously
- **Phase 6**: T106-T118 (documentation sections) are independent and can be written in parallel; T099-T105 (team access) can proceed independently
- **Phase 7**: T129-T135 (testing and code quality) can run in parallel

---

## Implementation Strategy

### MVP Scope (User Story 1 - Git Deployment)

**Minimum Viable Product**: Deploy codebase to Pantheon and verify all files are present.

- Complete Phase 1 (Setup) and Phase 2 (Foundational - test structure only)
- Complete Phase 3 (User Story 1)
- Tasks: T001-T031 (~6-7 hours)
- Deliverable: Codebase pushed to Pantheon, verified via Git log and file inspection

### Incremental Delivery (User Story 2 - Drupal Installation)

**Next increment**: Add Drupal installation and configuration.

- Complete Phase 4 (User Story 2)
- Tasks: T032-T056 (~9-10 hours cumulative)
- Deliverable: Drupal fully installed on Pantheon dev with all modules enabled and config imported

### Full Feature Delivery (User Stories 3 & 4)

**Complete feature**: Add environment-specific settings, backups, team access, and documentation.

- Complete Phase 5 (User Story 3) and Phase 6 (User Story 4)
- Tasks: T057-T128 (~9-10 hours cumulative)
- Deliverable: All environments configured, automated backups verified, team access granted, comprehensive deployment documentation

### Polish & Launch (Phase 7)

**Final step**: Test coverage validation and launch readiness.

- Complete Phase 7 (Polish & Verification)
- Tasks: T129-T144 (~3-4 hours cumulative)
- Deliverable: All Playwright tests passing, feature ready for production

**Total Estimated Time**: ~27-35 hours for complete feature implementation (3-4 days of focused development)

---

## Success Criteria Mapping

| User Story | Success Criterion | Validation Task(s) |
|-----------|-------------------|-------------------|
| US1 | Code pushed to Pantheon with full history | T025-T029 (verify commits, files, modules) |
| US2 | Drupal fully installed with all modules | T048-T054 (verify config imported, theme active, content works) |
| US3 | Cache/debug settings per environment | T065-T077 (set config per env, export, commit) |
| US3 | Daily backups enabled and verified | T078-T083 (verify backup created and completed) |
| US3 | Error logs visible in Pantheon dashboard | T084-T089 (verify logs captured within 5 min) |
| US4 | Team members have Pantheon access | T099-T105 (add team member, verify access) |
| US4 | Deployment guide complete and tested | T106-T128 (documentation covers all 10 steps, tested by fresh dev) |
| Overall | All Playwright tests pass | T129-T130 (run full test suite, verify 100% pass) |

---

## Testing Requirements (Constitutional Mandate)

**Principle VII (Test Coverage - NON-NEGOTIABLE)**: All user story acceptance scenarios MUST be covered by automated Playwright tests before merge.

### Test Files

- `tests/pantheon-deployment.spec.ts`: Anonymous user tests (homepage, navigation, blog, forms)
- `tests/pantheon-deployment.admin.spec.ts`: Admin tests (Drupal installation, module enablement, content creation/persistence, environment verification, backup verification, error logging)

### Test Execution

Before merge, run:

```bash
npx playwright test --project=setup                                    # Authenticate admin once
npx playwright test tests/pantheon-deployment.spec.ts                  # Anonymous tests
npx playwright test --project=admin tests/pantheon-deployment.admin.spec.ts  # Admin tests
npx playwright test                                                     # All projects (chromium, firefox, webkit, Mobile Chrome)
```

**All projects must pass 100% before merge to develop/main.**

---

## Branch & Merge Strategy

1. **Branch**: `007-pantheon-drupal-setup` (already created by `/speckit.specify`)
2. **Develop on branch**: Implement all tasks on this feature branch
3. **Commit frequency**: 1 commit per completed user story (4 feature commits) + 1 polish commit
4. **Test before merge**: `npx playwright test` must pass 100%
5. **Create PR**: When all tests pass, create PR to develop/main
6. **Code review**: Reviewer verifies all tasks complete and tests passing
7. **Merge**: Squash or rebase merge after approval
8. **Deploy**: CI/CD automatically deploys to Pantheon

---

## Next Steps

1. ✅ Run `/speckit.tasks` (this document) to generate task list
2. ⏭️ Begin Phase 1 (Setup) - T001-T006
3. ⏭️ Begin Phase 2 (Foundational) - T007-T012
4. ⏭️ Begin Phase 3 (User Story 1) - T013-T031
5. ⏭️ Run full test suite: `npx playwright test` (should pass by T031)
6. ⏭️ Continue incrementally through User Stories 2, 3, 4
7. ⏭️ Complete Phase 7 (Polish) before merge

**Estimated completion**: 3-4 days of focused development for the complete feature
