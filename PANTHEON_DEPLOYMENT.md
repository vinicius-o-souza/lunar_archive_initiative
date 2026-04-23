# Pantheon Deployment Workflow: Lunar Archive Initiative

**Date Created**: 2026-04-23  
**Target Platform**: Pantheon (Professional tier or higher)  
**Audience**: Developers deploying and managing the Lunar Archive Initiative on Pantheon  
**Status**: Implementation in progress (Phase 2: Foundational)

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Step 1: Git Configuration](#step-1-git-configuration)
3. [Step 2: Codebase Deployment](#step-2-codebase-deployment)
4. [Step 3: Drupal Installation](#step-3-drupal-installation)
5. [Step 4: Configuration Import](#step-4-configuration-import)
6. [Step 5: Verification](#step-5-verification)
7. [Step 6: Promotion to Test](#step-6-promotion-to-test)
8. [Step 7: Environment Configuration](#step-7-environment-configuration)
9. [Step 8: Backup Verification](#step-8-backup-verification)
10. [Step 9: Team Access Configuration](#step-9-team-access-configuration)

---

## Prerequisites

Before starting this deployment, ensure you have:

1. **Pantheon Account**: Active Pantheon account with access to the Lunar Archive Initiative site
2. **Pantheon Site Created**: Site has been created via Pantheon dashboard (Professional tier or higher)
3. **Pantheon Terminus CLI**: Install from https://pantheon.io/docs/terminus
4. **SSH Keys Configured**: SSH keys uploaded to your Pantheon account
5. **Git Repository**: Local repository with `develop` branch as primary
6. **Local Drupal Installation**: DDEV environment with Drupal 11 fully installed and tested
7. **Database Credentials**: (Optional) For environment cloning, you'll need awareness of database sizes
8. **Team Email Addresses**: For Step 9, have email addresses of team members ready

---

## Step 1: Git Configuration

### Objective
Add Pantheon as a Git remote and verify SSH access.

### 1.1 Get Your Pantheon Git URL

1. Log in to https://dashboard.pantheon.io
2. Select your site (Lunar Archive Initiative)
3. Click **Connection Info** (top right)
4. Copy the Git URL (format: `git@codeserver.dev.[site-id].drush.in:dev`)

### 1.2 Add Pantheon Remote

```bash
# From project root
git remote add pantheon <paste-your-pantheon-git-url>

# Verify both origin and pantheon remotes exist
git remote -v
```

**Expected output:**
```
origin          https://github.com/your-org/lunar-archive-initiative.git (fetch)
origin          https://github.com/your-org/lunar-archive-initiative.git (push)
pantheon        git@codeserver.dev.[site-id].drush.in:dev (fetch)
pantheon        git@codeserver.dev.[site-id].drush.in:dev (push)
```

### 1.3 Verify SSH Connection

```bash
git ls-remote pantheon

# Should list refs without password prompt
# If auth fails: verify SSH keys with ssh-add -l
```

**Troubleshooting**: If SSH authentication fails:
- Verify SSH keys are in ~/.ssh/
- Add key to agent: `ssh-add ~/.ssh/id_rsa`
- Upload public key to Pantheon dashboard → Account Settings → SSH Keys

---

## Step 2: Codebase Deployment

### Objective
Push all code to Pantheon and verify deployment completed successfully.

### 2.1 Push Codebase

```bash
# Push develop branch to Pantheon's master (deploy branch)
git push pantheon develop:master

# This triggers:
# - Composer install (installs PHP dependencies)
# - Theme build (compiles TailwindCSS)
# - Code deployment to dev environment
```

### 2.2 Monitor Deployment

Watch the Pantheon dashboard:
1. Site → Development → Activity tab
2. Should show "Build in progress" → "Build successful" (2-5 minutes)

### 2.3 Verify Code on Pantheon

**Via Dashboard:**
- Site → Development → Code tab
- Confirm recent commits from your push are visible

**Via Git:**
```bash
git log pantheon/master --oneline -5
# Should show your recent commits
```

### 2.4 Verify Deployment Contents

The following directories should be present on Pantheon:

```bash
# SSH to dev and verify
terminus ssh [site-id].dev -- ls -la
# Should show: config/, web/, vendor/, composer.lock
```

Verify theme files:
```bash
terminus ssh [site-id].dev -- ls -la web/themes/custom/lunar_archive_initiative/
# Should show: components/, templates/, build/, src/
```

Verify custom modules:
```bash
terminus ssh [site-id].dev -- ls -la web/modules/custom/
# Should list all custom module directories
```

Verify dependencies:
```bash
terminus ssh [site-id].dev -- ls vendor/ | head -5
# Should list Composer packages (symfony, drupal, etc.)
```

**Tests**: Run Playwright verification tests
```bash
npx playwright test tests/pantheon-deployment.spec.ts --grep "Code Deployed"
```

---

## Step 3: Drupal Installation

### Objective
Complete Drupal 11 installation on Pantheon dev environment.

### 3.1 Trigger Installation via Web

1. Go to Pantheon dashboard → Development environment
2. Click **Visit Development Site** button
3. Pantheon detects Drupal not installed and displays installer form
4. Fill in the form:
   - **Site name**: "Lunar Archive Initiative"
   - **Admin email**: Your email address
   - **Admin password**: Strong password (save securely)
5. Click **Install** and wait for completion (2-5 minutes)

### 3.2 Verify Installation

Once installation completes, navigate to:
- https://dev-[site-id].pantheonsite.io/admin

You should reach the Drupal admin dashboard without a login form (Pantheon one-click login logs you in automatically).

### 3.3 Alternative: Command-Line Installation

If web installer fails, use drush:

```bash
# SSH to Pantheon
terminus ssh [site-id].dev

# Install Drupal with config
drush site:install --yes \
  --site-name="Lunar Archive Initiative" \
  --account-mail="admin@example.com" \
  --account-pass="strong-password"

# Clear caches
drush cache:rebuild
```

---

## Step 4: Configuration Import

### Objective
Import all Drupal configuration from `config/sync/` and enable required modules.

### 4.1 SSH to Dev Environment

```bash
terminus ssh [site-id].dev
```

### 4.2 Import Configuration

```bash
# Import all YAML configuration from config/sync/
drush config:import --yes

# This enables:
# - Webform module
# - Canvas Experience Builder
# - Views module
# - Custom modules (blog, vault-tracker, etc.)
# - All design tokens and theme settings
```

### 4.3 Clear Caches

```bash
drush cache:rebuild
```

### 4.4 Verify Modules Enabled

```bash
# List all enabled modules
drush pm:list --status=enabled

# Should include:
# - webform
# - canvas
# - views
# - blog
# - vault_tracker
# - (all other custom modules)
```

### 4.5 Verify Theme Active

```bash
drush theme:list

# Output should show:
# lunar_archive_initiative (ACTIVE)
# gin (admin)
```

---

## Step 5: Verification

### Objective
Verify Drupal is fully installed and all core features work.

### 5.1 Manual Verification Checklist

- [ ] **Homepage loads**: Visit https://dev-[site-id].pantheonsite.io (should load in <2 seconds)
- [ ] **Navigation visible**: Header and footer navigation should render
- [ ] **Admin accessible**: https://dev-[site-id].pantheonsite.io/admin (without login)
- [ ] **Forms work**: Webform module should process form submissions
- [ ] **Canvas pages render**: Pages created in Canvas XB should display correctly
- [ ] **Blog template visible**: Blog pages should use canvas templates
- [ ] **No critical errors**: No Drupal error messages in admin dashboard

### 5.2 Create Test Content

```bash
# From local DDEV or Pantheon SSH
drush node:create blog_post --title="Test Post - Pantheon Deployment" --body="This verifies content persistence."

# Verify content is saved
drush node:list --type=blog_post --limit=1
```

### 5.3 Run Playwright Tests

```bash
# From project root (local)
npx playwright test tests/pantheon-deployment.spec.ts --project=chromium
npx playwright test tests/pantheon-deployment.admin.spec.ts --project=admin
```

All tests should pass.

---

## Step 6: Promotion to Test

### Objective
Clone dev environment to test for pre-live validation.

### 6.1 Clone Database and Files

```bash
# Via Pantheon Dashboard:
# 1. Development → Code tab → Clone Live to Dev to Test
# OR use Pantheon CLI

terminus env:clone-content [site-id].live test
# If live doesn't exist yet, clone dev to test
terminus env:clone-content [site-id].dev test
```

### 6.2 Run Tests on Test Environment

```bash
BASE_URL=https://test-[site-id].pantheonsite.io npx playwright test
```

All tests should pass on test environment.

---

## Step 7: Environment Configuration

### Objective
Set cache and debug settings per environment (dev/test/live).

### 7.1 Dev Environment Settings

```bash
# SSH to dev
terminus ssh [site-id].dev

# Disable page cache on dev
drush config:set system.performance cache.page.max_age 0

# Enable verbose logging on dev
drush config:set system.logging error_level verbose

# Disable render cache on dev
drush config:set system.performance cache.page.use_internal_cache false

# Clear caches
drush cache:rebuild
```

### 7.2 Live Environment Settings

```bash
# SSH to live
terminus ssh [site-id].live

# Enable page cache on live (600 seconds)
drush config:set system.performance cache.page.max_age 600

# Disable verbose logging on live
drush config:set system.logging error_level some

# Enable render cache on live
drush config:set system.performance cache.page.use_internal_cache true

# Clear caches
drush cache:rebuild
```

### 7.3 Export and Commit Config Changes

```bash
# From local DDEV
ddev drush config:export --yes

# Commit changes
git add config/sync/system.performance.yml config/sync/system.logging.yml
git commit -m "feat(drupal): environment-specific cache and debug settings"

# Push to Pantheon (updates config on all environments)
git push pantheon develop:master
```

---

## Step 8: Backup Verification

### Objective
Verify automated backups are running and can be restored.

### 8.1 Access Backup Tab

1. Pantheon dashboard → Development environment
2. Click **Backups** tab
3. Verify **Automated Backups** toggle is enabled

### 8.2 Trigger Manual Backup

1. Click **Create Backup** button
2. Select **Full backup** (database + files)
3. Wait for status to change from "Pending" to "Completed" (1-5 minutes)

### 8.3 Verify Backup

- [ ] Backup size is reasonable (50MB - 1GB depending on content)
- [ ] Backup timestamp is recent
- [ ] Backup status shows "Completed" (not "Pending" or "Failed")

### 8.4 Test Restore Process (Optional)

1. Click the backup → **Restore** button
2. Confirm restoration to same environment
3. Verify homepage loads and content is present

---

## Step 9: Team Access Configuration

### Objective
Grant team members access to Pantheon environments.

### 9.1 Add Team Member via Dashboard

1. Pantheon dashboard → Site Settings → **Team** tab
2. Click **Add Team Member**
3. Enter team member email address
4. Select **Developer** role
   - Allows: Code deployment to dev, read-only access to test/live
   - Prevents: Database/file restoration, live deployment
5. Click **Add** — Pantheon sends email invitation
6. Team member receives email and accepts invitation

### 9.2 Alternative: Terminus CLI

```bash
# Add team member with Developer role
terminus site:team:add [site-id] [email] developer
```

### 9.3 Verify Team Member Access

- [ ] Team member receives invitation email
- [ ] Team member accepts invitation
- [ ] Team member logs into Pantheon and sees site listed
- [ ] Team member can access Development → Code tab (deployment)
- [ ] Team member cannot access Backups tab (read-only for test/live)

### 9.4 Role Reference

| Role | Dev | Test | Live | Backups |
|------|-----|------|------|---------|
| Admin | Full | Full | Full | Yes |
| Developer | Deploy + View | Deploy + View | Read-only | No |
| Viewer | View | View | View | No |

---

## Step 10: Documentation & Knowledge Base

### 10.1 This Document

You're reading it! This guide covers all 10 deployment steps.

### 10.2 Quick Reference: Common Commands

```bash
# SSH to environment
terminus ssh [site-id].dev
terminus ssh [site-id].test
terminus ssh [site-id].live

# Clear caches
drush cache:rebuild

# Export configuration
ddev drush config:export --yes

# Import configuration
drush config:import --yes

# List enabled modules
drush pm:list --status=enabled

# List active theme
drush theme:list

# View Drupal status
drush status

# Push code to Pantheon
git push pantheon develop:master

# Monitor deployment
terminus env:info [site-id].dev
```

### 10.3 Links

- **Pantheon Dashboard**: https://dashboard.pantheon.io
- **Pantheon Docs**: https://pantheon.io/docs
- **Drupal Docs**: https://drupal.org/docs
- **Playwright Docs**: https://playwright.dev
- **Lunar Archive Initiative Repo**: (your GitHub URL)

---

## Troubleshooting

### Git Push Fails

**Error**: `fatal: Could not read from remote repository`

**Solution**:
1. Verify SSH keys: `ssh-add -l`
2. Add key if missing: `ssh-add ~/.ssh/id_rsa`
3. Test SSH connection: `ssh git@codeserver.dev.[site-id].drush.in`

### Drupal Installation Fails

**Error**: Installer form doesn't appear or installation hangs

**Solution**:
1. Check Pantheon Activity tab for build errors
2. Verify Composer install completed: `terminus ssh [site-id].dev -- composer install`
3. Try command-line installation (Step 3.3)

### Configuration Import Fails

**Error**: `Drupal\config\ConfigImportContext ... validation errors`

**Solution**:
1. Check for missing dependencies: `drush pm:list --status=uninstalled | grep required`
2. Install missing modules: `drush pm:enable --yes [module-name]`
3. Retry config import: `drush config:import --yes`

### Slow Homepage (>2 seconds)

**Error**: Homepage takes >2 seconds to load

**Solution**:
1. Verify caching is enabled on production: `drush config:get system.performance`
2. Clear caches: `drush cache:rebuild`
3. Check for slow database queries: `terminus drush [site-id].live -- watchdog:show --limit=10`
4. Consider upgrading to Business plan (faster infrastructure)

### Tests Fail

**Error**: `npx playwright test` returns failures

**Solution**:
1. Verify BASE_URL points to correct environment: `BASE_URL=https://dev-[site-id].pantheonsite.io npx playwright test`
2. Check that admin session exists: `npx playwright test --project=setup` (creates admin session)
3. Review test output: `npx playwright test --reporter=html` and open report

---

## Final Verification Checklist

- [ ] Code deployed to Pantheon ✓
- [ ] Drupal installed on dev ✓
- [ ] Configuration imported (all modules enabled) ✓
- [ ] Homepage loads <2 seconds ✓
- [ ] Admin dashboard accessible ✓
- [ ] Test content created and saved ✓
- [ ] Environment-specific cache settings applied ✓
- [ ] Backups enabled and verified ✓
- [ ] Team members added and verified ✓
- [ ] All Playwright tests pass ✓
- [ ] Documentation complete ✓

**Status**: Ready for production launch!

---

## Version History

| Date | Version | Notes |
|------|---------|-------|
| 2026-04-23 | 1.0 | Initial deployment guide (Phase 2 - Foundational) |

---

**Questions or Issues?**
Contact: [your-contact-info]  
Documentation: See CLAUDE.md for development workflow
