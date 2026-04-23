# Quickstart: Pantheon Drupal Deployment

**Feature**: 007-pantheon-drupal-setup  
**Date**: 2026-04-23  
**Audience**: Developers deploying the Lunar Archive Initiative to Pantheon

---

## Prerequisites

Before starting this deployment, ensure you have:

1. **Pantheon Account**: Active Pantheon account with access to the project site
2. **Pantheon Site Created**: Site created via Pantheon dashboard (UI) — nothing deployed yet
3. **Site Plan**: Professional tier or higher (enables automated backups, development features)
4. **Pantheon Terminus**: Install Pantheon CLI tool locally: https://pantheon.io/docs/terminus
5. **SSH Keys**: SSH keys configured on your local machine and uploaded to Pantheon account
6. **Git Access**: Local Git repository configured with `develop` branch as primary
7. **Drupal Site**: Local DDEV environment with Drupal 11 fully installed and tested

---

## Step 1: Configure Pantheon Git Remote

### 1.1 Get Your Pantheon Git URL

1. Log in to Pantheon dashboard
2. Navigate to your site
3. Click "Connection Info" (top right)
4. Copy the Git URL (format: `git@codeserver.dev.[site-id].drush.in:dev`)

### 1.2 Add Pantheon as Git Remote

From your local repository:

```bash
git remote add pantheon <paste-pantheon-git-url>
git remote -v  # Verify both 'origin' and 'pantheon' are listed
```

### 1.3 Verify Remote Connection

```bash
git ls-remote pantheon  # Should list refs without prompting for password
```

If authentication fails, verify SSH keys are configured (`ssh-add -l`).

---

## Step 2: Push Codebase to Pantheon

### 2.1 Push All Code

Push your `develop` branch to Pantheon's `master` branch (Pantheon's deploy branch):

```bash
git push pantheon develop:master
```

Monitor the push. Pantheon will:
- Receive all commits
- Run `composer install` to install PHP dependencies
- Build the theme and compile TailwindCSS

### 2.2 Verify Code on Pantheon

```bash
# Via Pantheon dashboard: Click "Code" tab → Recent commits should list your push

# Via Git:
git log pantheon/master --oneline -5  # Show recent commits on Pantheon
```

### 2.3 Verify Branch Visibility

```bash
git ls-remote pantheon  # Check for develop branch (if you pushed it)
```

---

## Step 3: Install Drupal on Pantheon Dev Environment

### 3.1 Trigger Installation via Web

1. Go to Pantheon dashboard → Development environment
2. Click "Visit Development Site"
3. Pantheon detects Drupal is not installed and shows the installer form
4. Fill in the form:
   - **Site name**: "Lunar Archive Initiative" (or your preferred name)
   - **Admin email**: Your email address
   - **Admin password**: Strong password (save securely)
5. Click "Install" and wait for completion (2-5 minutes)

**OR** via drush (advanced):

```bash
ddev drush -l 'https://dev-[site-id].pantheonsite.io' site:install --yes
```

### 3.2 Verify Installation Success

Visit your Pantheon dev site:
- Homepage should render without errors
- Admin panel (`/admin`) should be accessible
- Drupal status page should show no critical errors

---

## Step 4: Import Drupal Configuration

### 4.1 Import Config from Code

SSH to Pantheon dev environment:

```bash
terminus ssh [site-id].dev -- drush config:import --yes
```

Or locally via DDEV (if site is accessible via Pantheon SSH tunnel):

```bash
ddev drush config:import --yes
```

**What this does**:
- Imports all YAML configuration from `config/sync/` directory
- Enables all required modules: Webform, Canvas XB, Views, custom modules
- Configures theme settings, permissions, content types, etc.

### 4.2 Clear Caches

```bash
terminus ssh [site-id].dev -- drush cache:rebuild
# OR locally:
ddev drush cache:rebuild
```

### 4.3 Verify Configuration Applied

```bash
terminus ssh [site-id].dev -- drush status
# Should show:
# - Drupal version: 11.0.x
# - Database: Connected ✓
# - Active theme: lunar_archive_initiative
# - All required modules enabled ✓
```

---

## Step 5: Verify Core Functionality

### 5.1 Manual Tests

Visit your dev site and verify:

1. **Homepage**: Loads in <2 seconds, renders navigation/footer/hero
2. **Admin Panel**: Accessible at `/admin`, all menu items present
3. **Blog Page**: Blog content and cards render correctly
4. **Forms**: Webform (newsletter, contact) submit without errors
5. **Canvas Pages**: Any Canvas-built pages render content correctly

### 5.2 Run Playwright Tests

```bash
# From repo root
npx playwright test tests/pantheon-deployment.spec.ts

# If admin tests are defined:
npx playwright test --project=admin tests/pantheon-deployment.admin.spec.ts
```

All tests should pass before proceeding to test environment.

---

## Step 6: Promote Code to Test Environment

### 6.1 Push Code to Test (Optional)

If Pantheon is configured to deploy from a specific branch:

```bash
git push pantheon develop:test  # Or your configured branch for test
```

### 6.2 Clone Database from Dev (Optional)

To test with data:

1. Pantheon dashboard → Test environment
2. Click "Clone" → Select "Clone from Dev"
3. Wait for clone to complete (2-5 minutes)
4. Clear caches: `terminus ssh [site-id].test -- drush cache:rebuild`

---

## Step 7: Configure Environment-Specific Settings

### 7.1 Set Cache Settings per Environment

**Development environment** (debug ON, cache OFF):

```bash
terminus drush [site-id].dev -- config:set system.performance cache.page.max_age 0
terminus drush [site-id].dev -- config:set system.logging error_level verbose
```

**Test environment** (cache OFF, debug OFF):

```bash
terminus drush [site-id].test -- config:set system.performance cache.page.max_age 0
```

**Live environment** (cache ON, debug OFF):

```bash
terminus drush [site-id].live -- config:set system.performance cache.page.max_age 600
terminus drush [site-id].live -- config:set system.logging error_level some
```

Export and commit changes:

```bash
ddev drush config:export --yes
git add config/sync/
git commit -m "feat(drupal): environment-specific cache settings"
```

### 7.2 Set Environment Variables (if needed)

Pantheon dashboard → Site Settings → Environment Variables

```
EXAMPLE_API_KEY = [value for this environment]
MAIL_FROM = no-reply@lunar-archive-initiative.com
```

---

## Step 8: Verify Backups Are Running

### 8.1 Check Backup Schedule

1. Pantheon dashboard → Development environment
2. Click "Backups" tab
3. Verify "Automated backups" shows daily schedule
4. Wait for first automatic backup to complete (typically overnight)

### 8.2 Manual Backup (Test)

1. Click "Create Backup" button
2. Wait for backup to complete (1-2 minutes)
3. Verify backup appears in list with status "Completed"
4. Note the backup ID and timestamp

### 8.3 Test Backup Restore (Non-Destructive)

1. Clone dev environment to a temporary test environment
2. On the temporary environment, click "Backups"
3. Select any backup → Click "Restore"
4. Wait for restore to complete
5. Verify site still renders correctly
6. Delete temporary environment

---

## Step 9: Set Up Team Access

### 9.1 Add Team Members to Pantheon

1. Pantheon dashboard → Site Settings → Team
2. Add team member by email address
3. Assign role: `Developer` (can deploy) or `Viewer` (read-only)

### 9.2 Invite via Pantheon Account

Team member receives email invitation to join the site.

### 9.3 Environment-Specific Permissions (Advanced)

Via Terminus CLI:

```bash
terminus site:team:add [site-id] [email] developer
```

---

## Step 10: Document Deployment Workflow

Create `PANTHEON_DEPLOYMENT.md` in project root documenting:

1. **Prerequisites**: Pantheon account, site created, plan tier
2. **Git Setup**: `git remote add pantheon [url]`, `git push pantheon develop:master`
3. **Installation**: Drupal installer or drush command
4. **Config Import**: `drush config:import --yes`
5. **Verification**: Manual tests + Playwright tests
6. **Promotion**: Clone to test, code push to live
7. **Monitoring**: Backup verification, error log visibility
8. **Team Access**: Role assignments per environment
9. **Troubleshooting**: Common issues and recovery steps

---

## Troubleshooting

### Git Push Fails

**Error**: `fatal: not a git repository`

**Solution**: Ensure you're in the project root with `.git` directory present.

### Drupal Installation Fails

**Error**: `Database connection error` or `MySQL error`

**Solution**: 
1. Wait 5 minutes for Pantheon database to fully initialize
2. Manually run `terminus ssh [site-id].dev -- drush status` to check database connection
3. Retry installation via web form

### Config Import Fails

**Error**: `Unable to read config file` or `Module not found`

**Solution**:
1. Verify `config/sync/` directory exists and is tracked in Git
2. Check that all module dependencies are listed in `composer.json`
3. Run `ddev composer update` locally and push changes to Pantheon
4. Retry `drush config:import`

### Homepage Loads Slowly (>2 seconds)

**Check**:
1. Cache enabled on live/test: `drush config:get system.performance cache.page.max_age`
2. Database queries slow: `drush sql:query "SHOW PROCESSLIST;"`
3. Theme assets compiled: Check `web/themes/custom/lunar_archive_initiative/build/main.min.css` exists

**Solution**:
1. Enable caching: `drush config:set system.performance cache.page.max_age 600`
2. Clear caches: `drush cache:rebuild`
3. Recompile theme: `npm run build` and push to Pantheon

### Playwright Tests Fail on Pantheon

**Check**: 
1. Admin authentication: Run `npx playwright test --project=setup` to create auth session
2. URL configuration: Verify `baseURL` in `playwright.config.ts` matches Pantheon site URL
3. Environment differences: Dev uses different cache/debug settings — tests may behave differently

**Solution**:
1. Generate fresh admin session: `rm tests/.auth/admin.json && npx playwright test --project=setup`
2. Update baseURL to Pantheon dev URL
3. Run tests with debug output: `npx playwright test --debug`

---

## Next Steps

After successful deployment:

1. ✅ Verify all four user story acceptance scenarios pass
2. ✅ Run full Playwright test suite on Pantheon dev
3. ✅ Document any environment-specific issues discovered
4. ✅ Promote code to test environment for pre-live verification
5. ✅ Final verification on live environment before public launch

---

## Reference

- **Pantheon Dashboard**: https://dashboard.pantheon.io
- **Pantheon Docs**: https://pantheon.io/docs
- **Drupal Docs**: https://www.drupal.org/docs
- **Playwright Docs**: https://playwright.dev
