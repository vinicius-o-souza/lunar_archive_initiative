# lunar_archive_initiative Development Guidelines

Auto-generated from all feature plans. Last updated: 2026-04-10

## Active Technologies

- PHP 8.x (Drupal 11), Twig 3, JavaScript (ES modules) + Drupal CMS 2.0, Haven base theme, Canvas Experience Builder, TailwindCSS (compiled in child theme), CVA (class-variance-authority via `cva` module) (001-website-navigations)

## Project Structure

```text
public_html/
├── modules/custom/        # Custom Drupal modules
├── themes/custom/lunar_archive_initiative/
│   ├── components/        # SDC components (navbar, footer, etc.)
│   ├── templates/         # Twig overrides (navigation/, block/, layout/)
│   ├── src/               # JS source
│   └── build/             # Compiled CSS/JS (do not edit)
├── config/sync/           # Exported Drupal configuration YAML
└── profiles/              # Drupal CMS 2.0 install profile
specs/                     # Feature specs and plans (speckit)
```

## Commands

```bash
# Drupal (always via DDEV)
ddev drush cache:rebuild
ddev drush config:export --yes
ddev drush config:import --yes

# Theme (from public_html/themes/custom/lunar_archive_initiative/)
npm run format
npm run build
```

## Code Style

- PHP: `declare(strict_types=1);`, constructor injection, no `\Drupal::` in class bodies, OOP hooks via `#[Hook]` in `src/Hook/`
- Twig: CVA for all conditional classes, `with only` on all component includes, no inline conditionals in attributes
- CSS: TailwindCSS utility classes only; no inline styles

## Recent Changes

- 001-website-navigations: Added PHP 8.x (Drupal 11), Twig 3, JavaScript (ES modules) + Drupal CMS 2.0, Haven base theme, Canvas Experience Builder, TailwindCSS (compiled in child theme), CVA (class-variance-authority via `cva` module)

<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->
