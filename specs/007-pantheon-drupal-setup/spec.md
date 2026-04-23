# Feature Specification: Pantheon Drupal Setup & Deployment

**Feature Branch**: `007-pantheon-drupal-setup`  
**Created**: 2026-04-23  
**Status**: Draft  
**Input**: User description: "I want to host this website on the pantheon. I just created the website on the Pantheon UI, but I didn't install Drupal yet."

## User Scenarios & Testing *(mandatory)*

<!--
  IMPORTANT: User stories should be PRIORITIZED as user journeys ordered by importance.
  Each user story/journey must be INDEPENDENTLY TESTABLE - meaning if you implement just ONE of them,
  you should still have a viable MVP (Minimum Viable Product) that delivers value.
  
  Assign priorities (P1, P2, P3, etc.) to each story, where P1 is the most critical.
  Think of each story as a standalone slice of functionality that can be:
  - Developed independently
  - Tested independently
  - Deployed independently
  - Demonstrated to users independently
-->

### User Story 1 - Deploy Codebase to Pantheon via Git (Priority: P1)

A developer needs to connect the local Drupal codebase to the Pantheon Git repository and push all code changes so that Pantheon has the complete application ready for deployment.

**Why this priority**: Without the codebase on Pantheon, the environment cannot function. This is the prerequisite for all subsequent steps.

**Independent Test**: Can be fully tested by cloning the Pantheon repo and verifying all theme files, modules, config, and composer.lock are present and match the local repository.

**Acceptance Scenarios**:

1. **Given** a Pantheon site is created but empty, **When** the developer configures the Git remote and pushes the lunar_archive_initiative codebase, **Then** all code including themes, custom modules, config, and dependencies are available in the Pantheon repo
2. **Given** code is pushed to Pantheon, **When** the developer views the Git log in the Pantheon dashboard, **Then** recent commits are visible
3. **Given** the codebase is pushed, **When** the developer checks out the `develop` branch on Pantheon, **Then** the site is ready for Drupal installation

---

### User Story 2 - Install Drupal on Pantheon & Configure Environment (Priority: P1)

A developer needs to complete the Drupal 11 installation on the Pantheon dev environment, configure environment variables, and ensure all connections (database, Redis cache, logging) are active.

**Why this priority**: Installation must complete before any content can be created or tested. This is the core initialization step.

**Independent Test**: Can be fully tested by accessing the Drupal admin dashboard, verifying the site homepage renders, and confirming the database is connected and accessible.

**Acceptance Scenarios**:

1. **Given** code is deployed to Pantheon dev, **When** the developer runs Drupal installation, **Then** the site is fully installed with all required modules enabled
2. **Given** Drupal is installed, **When** the developer accesses `/admin`, **Then** they are logged in with superuser privileges (via Pantheon's one-click login)
3. **Given** Drupal is running, **When** the developer checks site status, **Then** all extensions load without errors and the theme is active
4. **Given** the site is installed, **When** the developer creates a test node, **Then** it is persisted to the database and renders on the front-end

---

### User Story 3 - Set Up Environment-Specific Configuration & Backups (Priority: P2)

A developer needs to ensure each Pantheon environment (dev, test, live) has correct configuration for Drupal, and that automated backups and monitoring are enabled.

**Why this priority**: Configuration ensures the site behaves correctly across environments. Backups protect against data loss in production. This is essential before going live.

**Independent Test**: Can be fully tested by verifying backup jobs run automatically, checking environment-specific Drupal settings (cache/debug) are applied correctly, and confirming error logs are captured in Pantheon's dashboard.

**Acceptance Scenarios**:

1. **Given** Pantheon environments are set up, **When** the developer configures Drupal settings per environment, **Then** dev/test have debugging enabled and all caching disabled; live has debugging disabled and all caching enabled
2. **Given** the site is in production, **When** a backup is triggered, **Then** all database and files backups complete within expected timeframe
3. **Given** Drupal error logging is configured, **When** an error occurs on the live site, **Then** the error is captured and visible in Pantheon's dashboard within 5 minutes

---

### User Story 4 - Document Deployment Workflow & Team Access (Priority: P3)

A developer needs to document how the team will deploy code changes, manage environments, and access the production site for support and maintenance.

**Why this priority**: Documentation ensures the team can independently deploy and support the site without blocking on the initial developer. This is post-launch support.

**Independent Test**: Can be fully tested by having another team member follow the deployment steps and successfully complete a code push to each environment.

**Acceptance Scenarios**:

1. **Given** the deployment process is documented, **When** a team member follows the guide, **Then** they can deploy a feature branch to dev without assistance
2. **Given** team access is configured, **When** authorized users log into the Pantheon dashboard, **Then** they see appropriate environments and can view logs/backups
3. **Given** documentation exists, **When** a team member encounters a deployment issue, **Then** the guide provides troubleshooting steps

---

### Edge Cases

- What happens if the Pantheon database initialization fails during Drupal install? → Retry via Pantheon UI or CLI; may require manual database reset
- How are local config changes (settings.local.php) handled on Pantheon? → Pantheon provides pantheon.settings.php; local config must be moved or excluded from version control
- What if the theme or custom modules have unsupported PHP extensions? → Verify extension availability on Pantheon; use Pantheon's supported extension list
- How are large media files handled given Pantheon's file storage limits? → Document limits and configure appropriate cleanup policies for temp files and old backups

---

## Clarifications

### Session 2026-04-23

- Q: What specific Drupal settings should be environment-specific (dev/test/live)? → A: Standard Pantheon configuration: Dev/test have debugging enabled and caching disabled; live has all caching enabled and debugging disabled.
- Q: Should Playwright tests run against fresh demo content or a production database copy? → A: Fresh demo/test content with seeded data; no production database dump required for automated tests.
- Q: Should external error monitoring integration (Sentry, New Relic, etc.) be in-scope or deferred? → A: In-scope: Pantheon dashboard and native Drupal logging only; external monitoring can be added in a follow-up feature.

---

## Requirements *(mandatory)*

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right functional requirements.
-->

### Functional Requirements

- **FR-001**: The Lunar Archive Initiative codebase must be pushed to Pantheon's Git repository with all commits, branches, and full history intact
- **FR-002**: Drupal 11 must be installed on the Pantheon dev environment with all required modules (Webform, Canvas XB, custom modules) enabled and functional
- **FR-003**: The lunar_archive_initiative theme must be set as the active theme and render without errors on both admin and public pages
- **FR-004**: Database connection must be active and verified; the Drupal configuration must be fully imported from `config/sync/`
- **FR-005**: Environment variables and secrets (API keys, credentials if any) must be securely stored in Pantheon's environment variables, not in committed code
- **FR-006**: All environment tiers (dev, test, live) must be created and accessible; code deployments from dev → test → live must be possible
- **FR-007**: Automated daily backups must be enabled for the database and files on all environments
- **FR-008**: Error logging must be configured; errors must be captured by native Drupal logging and visible in Pantheon's dashboard. External monitoring integration (e.g., Sentry, New Relic) is out of scope for this feature
- **FR-009**: Team members must have appropriate access to Pantheon environments with role-based permissions (e.g., developer access to dev, limited access to live)
- **FR-010**: A deployment workflow document must be created detailing how to deploy code, manage databases, and handle environment promotion

### Key Entities

- **Pantheon Site**: The hosted Drupal environment with dev, test, and live tiers
- **Git Repository**: Pantheon's Git remote containing all codebase commits and branches
- **Drupal Database**: The MySQL database provisioned by Pantheon and configured in Drupal
- **File Storage**: Pantheon's private file system for uploads and media; synchronized across environments
- **Backups**: Automated snapshots of database and files; stored in Pantheon with configurable retention
- **Team Access**: Pantheon user accounts with role-based permissions for deployments and administration

## Success Criteria *(mandatory)*

<!--
  ACTION REQUIRED: Define measurable success criteria.
  These must be technology-agnostic and measurable.
-->

### Measurable Outcomes

- **SC-001**: The Lunar Archive Initiative homepage loads in under 2 seconds on the Pantheon dev environment
- **SC-002**: All team members can access the Pantheon dashboard and deploy code to dev without requiring admin intervention
- **SC-003**: Automated backups complete daily without errors; at least one full backup is retained per month
- **SC-004**: 100% of core functionality (navigation, footer, forms, blog templates) works identically on Pantheon as on local DDEV
- **SC-005**: The site passes all existing Playwright E2E tests without modifications on the Pantheon dev environment
- **SC-006**: Error logs are captured by native Drupal logging and accessible in Pantheon's dashboard for at least 30 days; critical errors are visible within 5 minutes of occurrence
- **SC-007**: Database and file synchronization between environments completes in under 5 minutes; no data is lost during promotion

## Assumptions

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right assumptions based on reasonable defaults
  chosen when the feature description did not specify certain details.
-->

- **Local Setup**: The Drupal site is fully functional on local DDEV; all content, configuration, and custom code are complete and tested
- **Pantheon Site**: A Pantheon site has been created via the Pantheon UI with an appropriate plan (recommended: Professional tier or higher for production-grade features)
- **Git Workflow**: The team will use standard Git workflow (feature branches, pull requests, merge to develop/main); Pantheon Git is a deployment mirror, not the primary source
- **Composer Dependencies**: All PHP dependencies are defined in composer.json; Pantheon will run `composer install` during deployment
- **Database & Content**: For this feature, Pantheon will start with a fresh database and seeded demo content. Playwright E2E tests will run against this fresh content to ensure consistency and independence from production data. Existing local database migration (if needed) is deferred to a separate content migration feature
- **DNS & SSL**: DNS records and SSL certificates will be configured after initial deployment (out of scope for this feature)
- **Team Permissions**: Pantheon user accounts exist for all team members; only authorized users will be granted access
- **Monitoring**: This feature includes Pantheon dashboard and native Drupal error logging. External error monitoring services (e.g., New Relic, Sentry) are out of scope and can be integrated in a follow-up feature if needed
- **Backup Retention**: Pantheon's default backup retention policy is acceptable; no custom retention rules are required for v1
- **Drupal Version**: Drupal 11 is already confirmed to work locally; Pantheon supports this version natively
