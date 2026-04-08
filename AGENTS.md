# ✦ Lunar Archive Initiative

The Lunar Archive Initiative (LAI) is a fictitious non-profit web experience built as a portfolio project. It simulates an organization dedicated to preserving humanity's cultural and digital artifacts in a permanent vault on the Moon. The site combines a modern SaaS-style interface with non-profit storytelling — every product, plan, and interaction ties back to the Vault, which functions as both the narrative engine and the central design metaphor. This is entirely fictional and communicates that clearly throughout. The footer of every page reads: **THIS IS A FICTITIOUS PROJECT FOR PORTFOLIO PURPOSES.**

The project is built on Drupal CMS 2.0 using the Canvas Experience Builder for all page assembly, the Haven base theme with a custom child theme (`lunar_archive_initiative`), and TailwindCSS compiled into that child theme. Pages are content-driven: products and blog posts are all managed as Drupal content types, rendered through Views and Canvas sections using Haven's component library plus 8 bespoke Single Directory Components (SDCs) built for this project. Phosphor Icons is the only icon library. No frontend frameworks. No real API calls.

The tone throughout is dry and deadpan — the site presents itself as a completely legitimate organization. The humor comes from the contrast between serious delivery and an absurd premise. Do not wink at the camera. State everything as fact.

# Agent guidance for this Drupal site

This codebase is a Composer-managed Drupal site. Local development uses `ddev`.

## Local environment (DDEV)

Run commands from the project root:

- Start or restart the local environment with `ddev start`, `ddev restart`, and `ddev stop`.
- Install PHP dependencies with `ddev composer install`.
- Open the site with `ddev launch`.
- Run Drush commands with `ddev drush <command>` such as `status`, `user:login`,  `cache:rebuild`, and `update:db`.

DDEV project config lives in `.ddev/config.yaml`. Use `.ddev/config.local.yaml` for machine-specific overrides.

## Common Drupal workflows

- Add a module with `ddev composer require drupal/<project>`, then  `ddev drush pm:enable --yes <module_machine_name>`, then `ddev drush cache:rebuild`.
- Apply database updates after code changes with `ddev drush update:db --yes`.
- Import repository configuration into the site with `ddev drush config:import --yes`.
- Export site configuration back to the repo with `ddev drush config:export --yes`.

## Guardrails

- Do not commit secrets or machine-local overrides such as `.env`, `settings.local.php`, or `.ddev/config.local.yaml`.
- Do not commit `vendor/` or uploaded files under `web/sites/*/files`.
- Do not edit Drupal core or contributed projects in place.
- Put custom code in `web/modules/custom` and `web/themes/custom`.

## References

- https://docs.ddev.com/en/stable/
- https://www.drupal.org/docs/administering-a-drupal-site/configuration-management/workflow-using-drush
