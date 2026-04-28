<?php

declare(strict_types=1);

/**
 * @file
 * One-shot setup for feature 008-shop-products-donations.
 *
 * - Creates the "donation" commerce_product_type bundle.
 * - Adds field_image to the "default" product bundle.
 * - Adds field_stock to the "default" variation type.
 * - Deletes the placeholder "$10" product.
 * - Creates "Vault Access - Standard" and "Vault Access - Premium" products.
 * - Creates or migrates the "Donation to Lunar Archive Vault" product with 5
 *   variations under the "donation" variation type (deletes and recreates
 *   any existing variations on re-run).
 *
 * Run via:
 *   ddev drush php:script scripts/setup-commerce-008.php
 *
 * Idempotent: safe to re-run.
 */

use Drupal\commerce_price\Price;
use Drupal\commerce_product\Entity\Product;
use Drupal\commerce_product\Entity\ProductType;
use Drupal\commerce_product\Entity\ProductVariation;
use Drupal\field\Entity\FieldConfig;
use Drupal\field\Entity\FieldStorageConfig;
use Drupal\redirect\Entity\Redirect;

$etm = \Drupal::entityTypeManager();
$store_id = (int) array_key_first($etm->getStorage('commerce_store')->getQuery()->accessCheck(FALSE)->execute());

function message(string $msg): void {
  echo "[setup-008] $msg\n";
}

function internalPathExists(string $path): bool {
  if (preg_match('@^/node/(\d+)$@', $path, $matches)) {
    return (bool) \Drupal::entityTypeManager()->getStorage('node')->load((int) $matches[1]);
  }
  if (preg_match('@^/page/(\d+)$@', $path, $matches)) {
    return (bool) \Drupal::entityTypeManager()->getStorage('canvas_page')->load((int) $matches[1]);
  }
  return TRUE;
}

function activeComponentVersion(string $component_id): string {
  $component = \Drupal\canvas\Entity\Component::load($component_id);
  if (!$component) {
    throw new RuntimeException("Canvas component $component_id is not available.");
  }
  return $component->getActiveVersion();
}

function ensureDonationCanvasComponents(string $internal_path): void {
  if (!preg_match('@^/page/(\d+)$@', $internal_path, $matches)) {
    return;
  }

  $page = \Drupal::entityTypeManager()->getStorage('canvas_page')->load((int) $matches[1]);
  if (!$page) {
    return;
  }

  $components = $page->get('components')->getValue();
  foreach ($components as $component) {
    if (($component['component_id'] ?? '') === 'block.lunar_shop_donation_tier_cards') {
      message('Donate Canvas page already contains donation tier cards block.');
      return;
    }
  }

  $uuid = \Drupal::service('uuid');
  $section_uuid = $uuid->generate();
  $components[] = [
    'parent_uuid' => NULL,
    'slot' => NULL,
    'uuid' => $section_uuid,
    'component_id' => 'sdc.lunar_archive_initiative.section',
    'component_version' => activeComponentVersion('sdc.lunar_archive_initiative.section'),
    'inputs' => json_encode([
      'width' => '100%',
      'columns' => '1 column',
      'mobile_columns' => '1',
      'margin_block_start' => '48',
      'margin_block_end' => '48',
      'padding_block_start' => '0',
      'padding_block_end' => '0',
      'reverse_mobile' => FALSE,
      'restrict_width' => FALSE,
      'section_header' => TRUE,
      'section_footer' => FALSE,
      'no_animate' => FALSE,
    ], JSON_THROW_ON_ERROR),
    'label' => '',
  ];
  $components[] = [
    'parent_uuid' => $section_uuid,
    'slot' => 'header_slot',
    'uuid' => $uuid->generate(),
    'component_id' => 'sdc.lunar_archive_initiative.heading',
    'component_version' => activeComponentVersion('sdc.lunar_archive_initiative.heading'),
    'inputs' => json_encode([
      'heading_text' => 'Fund the Vault',
      'level' => 1,
      'text_size' => 'heading-responsive-4xl',
      'text_color' => 'default',
      'align' => 'center',
    ], JSON_THROW_ON_ERROR),
    'label' => '',
  ];
  $components[] = [
    'parent_uuid' => $section_uuid,
    'slot' => 'header_slot',
    'uuid' => $uuid->generate(),
    'component_id' => 'sdc.lunar_archive_initiative.text',
    'component_version' => activeComponentVersion('sdc.lunar_archive_initiative.text'),
    'inputs' => json_encode([
      'text' => [
        'value' => '<p>Your donation directly supports the preservation of the Lunar Archive Vault. Pick a tier below or enter a custom amount.</p>',
        'format' => 'canvas_html_block',
      ],
      'text_size' => 'text-lg',
      'text_color' => 'default',
      'columns' => '1 column',
    ], JSON_THROW_ON_ERROR),
    'label' => '',
  ];
  $components[] = [
    'parent_uuid' => $section_uuid,
    'slot' => 'main_slot',
    'uuid' => $uuid->generate(),
    'component_id' => 'block.lunar_shop_donation_tier_cards',
    'component_version' => activeComponentVersion('block.lunar_shop_donation_tier_cards'),
    'inputs' => json_encode([
      'label' => 'Donation Tiers',
      'label_display' => '0',
    ], JSON_THROW_ON_ERROR),
    'label' => '',
  ];

  $page->set('components', $components);
  $page->save();
  message('Added donation tier cards block to Donate Canvas page.');
}

// 1. Create the "donation" product type.
$donation_type = ProductType::load('donation');
if (!$donation_type) {
  ProductType::create([
    'id' => 'donation',
    'label' => 'Donation',
    'description' => 'Donation products that fund the Lunar Archive Vault.',
    'variationType' => 'default',
    'multipleVariations' => TRUE,
    'injectVariationFields' => TRUE,
  ])->save();
  message('Created product type "donation".');
}
else {
  message('Product type "donation" already exists.');
}

// 2. Add field_image to the "default" product bundle.
$field_image_storage = FieldStorageConfig::loadByName('commerce_product', 'field_image');
if (!$field_image_storage) {
  FieldStorageConfig::create([
    'entity_type' => 'commerce_product',
    'field_name' => 'field_image',
    'type' => 'image',
    'cardinality' => 1,
  ])->save();
  message('Created field storage field_image on commerce_product.');
}
elseif ((int) $field_image_storage->getCardinality() !== 1) {
  $field_image_storage->set('cardinality', 1)->save();
  message('Updated field_image cardinality to one image.');
}

$field_image_config = FieldConfig::loadByName('commerce_product', 'default', 'field_image');
if (!$field_image_config) {
  FieldConfig::create([
    'field_name' => 'field_image',
    'entity_type' => 'commerce_product',
    'bundle' => 'default',
    'label' => 'Image',
    'required' => FALSE,
    'settings' => [
      'file_directory' => 'commerce-products/[date:custom:Y]-[date:custom:m]',
      'file_extensions' => 'png jpg jpeg webp',
      'max_filesize' => '5 MB',
      'alt_field' => TRUE,
      'alt_field_required' => FALSE,
    ],
  ])->save();
  message('Created field_image on default product bundle.');
}

$legacy_field_images_config = FieldConfig::loadByName('commerce_product', 'default', 'field_images');
if ($legacy_field_images_config) {
  $product_storage = \Drupal::entityTypeManager()->getStorage('commerce_product');
  $product_ids = $product_storage->getQuery()
    ->accessCheck(FALSE)
    ->condition('type', 'default')
    ->execute();
  $migrated_count = 0;
  foreach ($product_storage->loadMultiple($product_ids) as $product) {
    if (!$product->hasField('field_images') || !$product->hasField('field_image')) {
      continue;
    }
    if ($product->get('field_images')->isEmpty() || !$product->get('field_image')->isEmpty()) {
      continue;
    }
    $values = $product->get('field_images')->getValue();
    $product->set('field_image', array_slice($values, 0, 1));
    $product->save();
    $migrated_count++;
  }
  message(sprintf(
    'Migrated %d product image value(s) from field_images to field_image.',
    $migrated_count
  ));
}

// Configure default form and view display for field_image.
$form_display = \Drupal::service('entity_display.repository')->getFormDisplay('commerce_product', 'default', 'default');
$form_display_changed = FALSE;
if ($form_display->getComponent('field_images')) {
  $form_display->removeComponent('field_images');
  $form_display_changed = TRUE;
}
if (!$form_display->getComponent('field_image')) {
  $form_display->setComponent('field_image', [
    'type' => 'image_image',
    'weight' => 3,
  ]);
  $form_display_changed = TRUE;
}
if ($form_display_changed) {
  $form_display->save();
  message('Enabled field_image on default product form display.');
}

$view_display = \Drupal::service('entity_display.repository')->getViewDisplay('commerce_product', 'default', 'default');
$view_display_changed = FALSE;
if ($view_display->getComponent('field_images')) {
  $view_display->removeComponent('field_images');
  $view_display_changed = TRUE;
}
if (!$view_display->getComponent('field_image')) {
  $view_display->setComponent('field_image', [
    'type' => 'image',
    'label' => 'hidden',
    'settings' => ['image_style' => 'large'],
    'weight' => 1,
  ]);
  $view_display_changed = TRUE;
}
if ($view_display_changed) {
  $view_display->save();
  message('Enabled field_image on default product view display.');
}

// 3. Add field_stock to the "default" variation type.
$stock_storage = FieldStorageConfig::loadByName('commerce_product_variation', 'field_stock');
if (!$stock_storage) {
  FieldStorageConfig::create([
    'entity_type' => 'commerce_product_variation',
    'field_name' => 'field_stock',
    'type' => 'integer',
    'cardinality' => 1,
    'settings' => ['unsigned' => TRUE],
  ])->save();
  message('Created field storage field_stock on commerce_product_variation.');
}

$stock_config = FieldConfig::loadByName('commerce_product_variation', 'default', 'field_stock');
if (!$stock_config) {
  FieldConfig::create([
    'field_name' => 'field_stock',
    'entity_type' => 'commerce_product_variation',
    'bundle' => 'default',
    'label' => 'Stock',
    'required' => FALSE,
    'default_value' => [['value' => 0]],
    'settings' => ['min' => 0],
  ])->save();
  message('Created field_stock on default variation bundle.');
}

$var_form = \Drupal::service('entity_display.repository')->getFormDisplay('commerce_product_variation', 'default', 'default');
if (!$var_form->getComponent('field_stock')) {
  $var_form->setComponent('field_stock', [
    'type' => 'number',
    'weight' => 10,
  ])->save();
  message('Enabled field_stock on variation form display.');
}

// 4. Delete the placeholder "$10" product and its variation.
foreach ($etm->getStorage('commerce_product')->loadMultiple() as $product) {
  if ($product->getTitle() === '$10') {
    foreach ($product->getVariations() as $variation) {
      $variation->delete();
    }
    $product->delete();
    message('Deleted placeholder "$10" product.');
  }
}

// 5. Create test products.
function createProduct(string $type, string $title, string $body, array $variations, int $store_id): void {
  $etm = \Drupal::entityTypeManager();
  $storage = $etm->getStorage('commerce_product');

  // Check if product with this title exists.
  $existing = $storage->loadByProperties([
    'type' => $type,
    'title' => $title,
  ]);
  if ($existing) {
    message("Product \"$title\" already exists; skipping.");
    return;
  }

  $product = Product::create([
    'type' => $type,
    'title' => $title,
    'body' => [
      'value' => $body,
      'format' => 'basic_html',
    ],
    'stores' => [$store_id],
    'status' => TRUE,
  ]);

  $variation_entities = [];
  foreach ($variations as $v) {
    $data = [
      'type' => 'default',
      'sku' => $v['sku'],
      'title' => $v['title'] ?? $title,
      'price' => new Price((string) $v['price'], 'USD'),
      'status' => TRUE,
    ];
    if (isset($v['stock'])) {
      $data['field_stock'] = $v['stock'];
    }
    $variation = ProductVariation::create($data);
    $variation->save();
    $variation_entities[] = $variation;
  }
  $product->setVariations($variation_entities);
  $product->save();
  message("Created product \"$title\" with " . count($variation_entities) . ' variation(s).');
}

createProduct(
  'default',
  'Vault Access - Standard',
  '<p>Baseline access to the Lunar Archive Vault. Admit one (1) mortal consciousness for indefinite viewing.</p>',
  [
    ['sku' => 'vault-std-001', 'price' => '25.00', 'stock' => 100],
  ],
  $store_id,
);

createProduct(
  'default',
  'Vault Access - Premium',
  '<p>Premium Vault privileges include quieter hallways, warmer lighting, and three (3) asterisks next to your name.</p>',
  [
    ['sku' => 'vault-prem-001', 'price' => '49.00', 'stock' => 50],
  ],
  $store_id,
);

// 6. Create or update donation product with 5 variations under the
//    "donation" variation type.
$donation_storage = $etm->getStorage('commerce_product');
$donation_existing = $donation_storage->loadByProperties([
  'type' => 'donation',
  'title' => 'Donation to Lunar Archive Vault',
]);
$donation_product = $donation_existing ? reset($donation_existing) : NULL;

if ($donation_product) {
  // Delete any existing variations regardless of bundle to fully migrate.
  foreach ($donation_product->getVariations() as $variation) {
    $variation->delete();
  }
  $donation_product->setVariations([]);
  message('Cleared existing donation variations for re-creation.');
}
else {
  $donation_product = Product::create([
    'type' => 'donation',
    'title' => 'Donation to Lunar Archive Vault',
    'body' => [
      'value' => '<p>Your contribution helps preserve the Vault. Every dollar keeps one photon from escaping into the void for another day.</p>',
      'format' => 'basic_html',
    ],
    'stores' => [$store_id],
    'status' => TRUE,
  ]);
  message('Created donation product shell.');
}

$donation_variations_data = [
  ['sku' => 'donation-10', 'title' => 'Supporter - $10', 'price' => '10.00'],
  ['sku' => 'donation-25', 'title' => 'Advocate - $25', 'price' => '25.00'],
  ['sku' => 'donation-50', 'title' => 'Guardian - $50', 'price' => '50.00'],
  ['sku' => 'donation-100', 'title' => 'Steward - $100', 'price' => '100.00'],
  ['sku' => 'donation-custom', 'title' => 'Custom Amount', 'price' => '1.00'],
];

$donation_variation_entities = [];
foreach ($donation_variations_data as $v) {
  $variation = ProductVariation::create([
    'type' => 'donation',
    'sku' => $v['sku'],
    'title' => $v['title'],
    'price' => new Price((string) $v['price'], 'USD'),
    'status' => TRUE,
  ]);
  $variation->save();
  $donation_variation_entities[] = $variation;
}
$donation_product->setVariations($donation_variation_entities);
$donation_product->save();
message('Recreated donation variations under "donation" variation type.');
if ($donation_product->isPublished()) {
  $donation_product->setUnpublished()->save();
  message('Unpublished donation product.');
}

$redirect_source = 'product/' . $donation_product->id();
$redirects = $etm->getStorage('redirect')->loadByProperties([
  'redirect_source__path' => $redirect_source,
]);
if (!$redirects) {
  Redirect::create([
    'redirect_source' => $redirect_source,
    'redirect_redirect' => 'internal:/donate',
    'status_code' => 301,
  ])->save();
  message("Created redirect /$redirect_source -> /donate.");
}
else {
  $redirect = reset($redirects);
  $redirect->set('redirect_redirect', 'internal:/donate');
  $redirect->set('status_code', 301);
  $redirect->save();
  message("Updated redirect /$redirect_source -> /donate.");
}

// 7. Ensure the /donate page path exists. If Canvas already owns /donate, keep
// it; the tier block below is path-scoped and does not require direct Canvas
// component placement.
$alias_storage = $etm->getStorage('path_alias');
$donate_internal_path = NULL;
foreach ($alias_storage->loadByProperties(['alias' => '/donate']) as $alias) {
  if (internalPathExists($alias->getPath())) {
    $donate_internal_path = $alias->getPath();
    break;
  }
  message('Deleted stale /donate alias pointing at ' . $alias->getPath() . '.');
  $alias->delete();
}

if ($donate_internal_path) {
  message("Donate page already exists ($donate_internal_path -> /donate).");
}
elseif ($etm->getDefinition('canvas_page', FALSE)) {
  $canvas_page = $etm->getStorage('canvas_page')->create([
    'title' => 'Donate',
    'description' => 'Your donation directly supports the preservation of the Lunar Archive Vault. Pick a tier below or enter a custom amount.',
    'status' => TRUE,
    'path' => ['alias' => '/donate'],
  ]);
  $canvas_page->save();
  $donate_internal_path = '/page/' . $canvas_page->id();
  message('Created Donate Canvas page (id: ' . $canvas_page->id() . ').');
}
else {
  $page_storage = $etm->getStorage('node');
  $donate_existing = $page_storage->loadByProperties([
    'type' => 'page',
    'title' => 'Donate',
  ]);
  if (!$donate_existing) {
    $donate_node = $page_storage->create([
      'type' => 'page',
      'title' => 'Donate',
      'status' => TRUE,
      'body' => [
        'value' => '<h2>Fund the Vault</h2><p>Your donation directly supports the preservation of the Lunar Archive Vault. Pick a tier below or enter a custom amount.</p>',
        'format' => 'basic_html',
      ],
      'path' => ['alias' => '/donate'],
    ]);
    $donate_node->save();
    $donate_internal_path = '/node/' . $donate_node->id();
    message('Created Donate page (nid: ' . $donate_node->id() . ').');
  }
  else {
    $donate_node = reset($donate_existing);
    $donate_node->set('path', ['alias' => '/donate']);
    $donate_node->save();
    $donate_internal_path = '/node/' . $donate_node->id();
    message('Updated existing Donate page alias (nid: ' . $donate_node->id() . ').');
  }
}

ensureDonationCanvasComponents($donate_internal_path);

message('Done.');
