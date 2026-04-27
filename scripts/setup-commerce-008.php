<?php

declare(strict_types=1);

/**
 * @file
 * One-shot setup for feature 008-shop-products-donations.
 *
 * - Creates the "donation" commerce_product_type bundle.
 * - Adds field_images to the "default" product bundle.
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

$etm = \Drupal::entityTypeManager();
$store_id = (int) array_key_first($etm->getStorage('commerce_store')->getQuery()->accessCheck(FALSE)->execute());

function message(string $msg): void {
  echo "[setup-008] $msg\n";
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

// 2. Add field_images to the "default" product bundle.
$field_images_storage = FieldStorageConfig::loadByName('commerce_product', 'field_images');
if (!$field_images_storage) {
  FieldStorageConfig::create([
    'entity_type' => 'commerce_product',
    'field_name' => 'field_images',
    'type' => 'image',
    'cardinality' => -1,
  ])->save();
  message('Created field storage field_images on commerce_product.');
}

$field_images_config = FieldConfig::loadByName('commerce_product', 'default', 'field_images');
if (!$field_images_config) {
  FieldConfig::create([
    'field_name' => 'field_images',
    'entity_type' => 'commerce_product',
    'bundle' => 'default',
    'label' => 'Images',
    'required' => FALSE,
    'settings' => [
      'file_directory' => 'commerce-products/[date:custom:Y]-[date:custom:m]',
      'file_extensions' => 'png jpg jpeg webp',
      'max_filesize' => '5 MB',
      'alt_field' => TRUE,
      'alt_field_required' => FALSE,
    ],
  ])->save();
  message('Created field_images on default product bundle.');
}

// Configure default form and view display for field_images.
$form_display = \Drupal::service('entity_display.repository')->getFormDisplay('commerce_product', 'default', 'default');
if (!$form_display->getComponent('field_images')) {
  $form_display->setComponent('field_images', [
    'type' => 'image_image',
    'weight' => 3,
  ])->save();
  message('Enabled field_images on default product form display.');
}

$view_display = \Drupal::service('entity_display.repository')->getViewDisplay('commerce_product', 'default', 'default');
if (!$view_display->getComponent('field_images')) {
  $view_display->setComponent('field_images', [
    'type' => 'image',
    'label' => 'hidden',
    'settings' => ['image_style' => 'large'],
    'weight' => 1,
  ])->save();
  message('Enabled field_images on default product view display.');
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

message('Done.');
