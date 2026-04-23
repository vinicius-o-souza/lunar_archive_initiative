# Research Findings: Pantheon Drupal Deployment

**Feature**: 007-pantheon-drupal-setup  
**Date**: 2026-04-23  
**Research Phase**: Phase 0 (unknowns resolution)

---

## 1. Pantheon Git Deployment Workflow

**Decision**: Use Pantheon's native Git repository as the deployment mirror with standard Git workflow.

**Rationale**: Pantheon provides a Git repository for each site. Code is deployed by pushing to Pantheon's Git repo; Pantheon's infrastructure automatically builds and serves the pushed code.

**How it works**:
- Each Pantheon site has a unique Git URL (provided in Pantheon dashboard)
- Add Pantheon repo as a remote: `git remote add pantheon [pantheon-git-url]`
- Push from local repo: `git push pantheon develop:master` (pushes local develop branch to Pantheon's master)
- Pantheon Git history is separate from the primary project repo (GitHub/GitLab); this is intentional — Pantheon Git is a deployment mirror, not the authoritative source
- Branch strategy: Local repo uses `develop` as primary branch; push to Pantheon's `master` (or `develop` if Pantheon site is configured for develop branch deployment)

**Integration with local workflow**:
- Primary repo (GitHub/GitLab) stores all branches and PRs
- Pantheon Git receives pushes from local develop/main branches
- CI/CD pipelines can be triggered on Pantheon pushes if needed

**Alternatives considered**:
- Pantheon Integrated Composer: Alternate workflow using Composer to manage dependencies. Rejected because the local project already has Composer setup; Git mirroring is simpler and preserves existing workflow.

---

## 2. Drupal 11 Installation on Pantheon

**Decision**: Use Pantheon's web-based installer (Standard) or drush via SSH/SFTP.

**Rationale**: Pantheon provides a web-based Drupal installer accessible via the Pantheon dashboard after code is deployed. This is the standard installation path for Pantheon-hosted Drupal sites.

**Exact steps**:
1. Push codebase to Pantheon (via Git workflow above)
2. Visit Pantheon site dashboard → click "Visit Development Site"
3. Pantheon detects Drupal installation incomplete; provides one-click install form
4. Fill in site name, admin email, admin password
5. Pantheon runs `drush site:install` with configuration
6. Upon completion, Drupal is fully installed with all enabled modules loaded

**Module enablement**:
- Drupal modules to enable are listed in `config/sync/` YAML files
- After installation, run `ddev drush config:import --yes` to import configuration
- This ensures all required modules (Webform, Canvas XB, custom modules, Views) are enabled and configured

**Alternative**: Use drush via Pantheon SSH: `ddev drush site:install --yes [options]`. This is more scriptable but requires SSH keys configured.

**Alternatives considered**:
- Manual module installation via admin UI: Rejected because config import is the Drupal standard and ensures consistency.

---

## 3. Environment Variables & Secrets on Pantheon

**Decision**: Use Pantheon's built-in environment variable system to store secrets per environment (dev/test/live).

**Rationale**: Pantheon allows setting environment variables via the dashboard or Terminus CLI. Variables are scoped per environment (dev, test, live) and injected into `$_ENV` at runtime. This is the secure, standard pattern for hosting secrets on Pantheon.

**Implementation**:
- Access Pantheon dashboard → Site Settings → Environment Variables
- Set key-value pairs (e.g., `EXAMPLE_API_KEY=secret123`)
- Variables are automatically available in Pantheon's `pantheon.settings.php` (included by Drupal bootstrap)
- In Drupal PHP code, access via `$_ENV['EXAMPLE_API_KEY']` or environment service
- Each environment (dev/test/live) has its own variable set

**For this feature**:
- No external API keys are currently required (feature does not call external services)
- Environment-specific secrets (if any, such as mail service credentials) would follow this pattern
- Pantheon provides automatic database and files credentials in `$_ENV` (no manual setup needed)

**Alternatives considered**:
- `.env` file in repo: Rejected because secrets must not be committed to version control (security risk).
- Pantheon config files: Rejected because Pantheon's environment variable system is the standard and supports per-environment variation.

---

## 4. Pantheon Backup Automation & Retention

**Decision**: Enable Pantheon's built-in daily automated backups with default 7-day retention for dev/test, 365-day retention for live.

**Rationale**: Pantheon automatically performs backups on Professional and higher plans. Backups include both database and files (site uploads). This is automatic and requires no configuration for basic usage.

**Backup system details**:
- **Frequency**: Daily at a scheduled time (Pantheon manages timing)
- **Scope**: Database + files (both included in one backup)
- **Retention (Professional plan)**: 7 backups retained (rolling 7-day window)
- **Retention (Business/Enterprise)**: Up to 30 backups with longer retention available
- **Access**: Via Pantheon dashboard → Backups tab; can download or restore with one click

**For this feature**:
- Daily backups are automatic on Professional plan; no additional configuration needed
- Backup completion is verified by checking Pantheon dashboard (manual verification)
- Automated testing of backup/restore is out of scope for this feature (operational task)

**Restoration workflow**:
- Pantheon dashboard → Backups tab → click "Restore" on any backup
- Database and files are restored to the selected environment
- Provides safety net for accidental data loss

**Alternatives considered**:
- Custom backup script: Rejected because Pantheon's automated system is simpler and more reliable.
- Third-party backup service (Backupsy, etc.): Rejected because Pantheon's built-in system is sufficient for the feature requirements.

---

## 5. Drupal Error Logging on Pantheon

**Decision**: Use native Drupal error logging (watchdog) with Pantheon's dashboard integration for log visibility.

**Rationale**: Drupal's built-in watchdog logs all errors to the database. Pantheon's dashboard displays recent logs via the "Logs" tab (aggregates watchdog entries). This provides error visibility without external service integration.

**Implementation**:
- Drupal watchdog automatically logs all errors, warnings, and notices
- Logs are stored in Drupal's `watchdog` table (database)
- Pantheon dashboard → Logs tab shows recent watchdog entries in real-time
- Log entries are retained for at least 30 days (Pantheon's default retention)

**For this feature**:
- No additional configuration needed; watchdog is enabled by default
- Success Criterion SC-006 requires "critical errors visible within 5 minutes" — this is met because watchdog logs immediately
- Error log accessibility is verified via Pantheon dashboard access

**Critical vs. non-critical logs**:
- Drupal watchdog logs all severity levels (emergency, alert, critical, error, warning, notice, info, debug)
- Filtering by severity is done in Pantheon dashboard or via drush
- Critical errors automatically propagate to Pantheon's dashboard log view

**External monitoring (out of scope)**:
- Sentry, New Relic, or similar services could be integrated but are explicitly out of scope per clarification (Monitoring assumption in spec)
- Alert integration (email, Slack) would require external service; not in scope for this feature

**Alternatives considered**:
- Syslog integration: Rejected because it requires external service (out of scope).
- Custom error monitoring: Rejected because watchdog + Pantheon dashboard is sufficient.

---

## 6. Database & Files Synchronization Between Environments

**Decision**: Use Pantheon's built-in environment cloning ("Clone" feature) for dev → test → live promotion. Database and files are cloned together.

**Rationale**: Pantheon provides one-click environment cloning via the dashboard. This is the standard and safest way to promote code and content between environments.

**Clone workflow**:

1. **Develop in dev environment**: Make code changes, push via Git, test functionality
2. **Promote to test**: Pantheon dashboard → Test tab → "Clone from Live" or "Clone from Dev"
   - Clones both database and files from source environment
   - Pantheon handles downtime minimization
   - Completion time: typically 2-5 minutes depending on database size
3. **Promote to live**: Pantheon dashboard → Live tab → "Clone from Test"
   - Same process as dev → test
   - Any data created in live is preserved; source data is overlaid

**For this feature**:
- Fresh demo content seeding (via code/modules/custom/data-loading) happens during Drupal installation or via fixture scripts
- Cloning between environments preserves content created in each environment
- No data loss occurs during promotion (clone operation is atomic)

**Environment-specific considerations**:
- Dev: Fresh instance for development; typically cloned from live before major testing
- Test: Staging environment; cloned from dev for pre-live verification
- Live: Production environment; receives code pushes and is cloned to test/dev for content promotion

**Synchronization direction**:
- Code flows: local → Pantheon dev → test → live (via Git pushes)
- Content/data flows: live → test → dev (via Pantheon Clone feature) for testing against production data (optional)
- Fresh content: Created per environment via seeding scripts during Drupal installation

**Alternatives considered**:
- Manual database export/import: Rejected because Pantheon's Clone feature is simpler and more reliable.
- Rsync for files: Rejected because Pantheon's Clone handles files automatically.
- Custom sync scripts: Rejected because Pantheon's built-in Clone is the standard Pantheon workflow.

---

## Technology Decisions Summary

| Decision | Choice | Rationale | Alternatives Rejected |
|----------|--------|-----------|----------------------|
| Git deployment | Pantheon Git (mirror) | Native Pantheon feature; standard workflow | Pantheon Integrated Composer (overcomplicated) |
| Drupal installation | Pantheon web installer + drush config:import | One-click + standard config import | Manual admin UI (inconsistent) |
| Secrets management | Pantheon environment variables | Native, per-environment, secure | .env files (not version-safe), config files (inflexible) |
| Backups | Pantheon automated daily | Built-in, no configuration needed | Custom scripts (maintenance burden), third-party (cost) |
| Error logging | Drupal watchdog + Pantheon dashboard | Native Drupal + platform visibility | Sentry/New Relic (out of scope), syslog (external) |
| Environment promotion | Pantheon Clone feature | Safe, atomic, one-click | Manual export/import (error-prone), rsync (incomplete) |

---

## Unknowns Resolved

All research tasks have been completed. No unresolved NEEDS CLARIFICATION markers remain. The implementation can proceed to Phase 1 design and task generation.
