<?php

declare(strict_types=1);

namespace Drupal\lunar_shop\Service;

use Drupal\commerce_cart\CartManagerInterface;
use Drupal\commerce_cart\CartProviderInterface;
use Drupal\commerce_order\Entity\OrderInterface;
use Drupal\commerce_price\Price;
use Drupal\commerce_product\Entity\ProductVariationInterface;
use Drupal\commerce_store\CurrentStoreInterface;
use Drupal\Core\Entity\EntityTypeManagerInterface;
use Drupal\Core\Session\AccountInterface;

/**
 * Builds donation orders from a tier variation (and optional custom amount).
 */
final class DonationOrderFactory {

  public const MIN_AMOUNT = 1;
  public const MAX_AMOUNT = 10000;
  public const CUSTOM_SKU = 'donation-custom';
  public const VARIATION_TYPE = 'donation';
  public const ORDER_TYPE = 'donation';
  public const ORDER_ITEM_TYPE = 'donation';

  public function __construct(
    private readonly CartProviderInterface $cartProvider,
    private readonly CartManagerInterface $cartManager,
    private readonly EntityTypeManagerInterface $entityTypeManager,
    private readonly CurrentStoreInterface $currentStore,
    private readonly AccountInterface $currentUser,
  ) {}

  /**
   * Loads a donation variation by ID, or returns NULL if invalid.
   *
   * Validates: exists, is active, is of the donation variation type.
   */
  public function loadDonationVariation(int $variation_id): ?ProductVariationInterface {
    $variation = $this->entityTypeManager
      ->getStorage('commerce_product_variation')
      ->load($variation_id);

    if (!$variation instanceof ProductVariationInterface) {
      return NULL;
    }
    if ($variation->bundle() !== self::VARIATION_TYPE) {
      return NULL;
    }
    if (!$variation->isPublished()) {
      return NULL;
    }
    return $variation;
  }

  /**
   * Validates a custom donation amount.
   *
   * @return float|null
   *   The validated amount as a float, or NULL if invalid.
   */
  public function validateCustomAmount(mixed $raw): ?float {
    if (!is_numeric($raw)) {
      return NULL;
    }
    $amount = (float) $raw;
    if ($amount < self::MIN_AMOUNT || $amount > self::MAX_AMOUNT) {
      return NULL;
    }
    return $amount;
  }

  /**
   * Creates a fresh donation order with one order item, returns the order.
   *
   * For the custom tier, pass the validated custom amount via $custom_amount.
   * For all other tiers, pass NULL — the variation's own price is used.
   */
  public function createDonationOrder(
    ProductVariationInterface $variation,
    ?float $custom_amount = NULL,
  ): OrderInterface {
    $is_custom = $variation->getSku() === self::CUSTOM_SKU;
    $unit_price = ($is_custom && $custom_amount !== NULL)
      ? new Price(number_format($custom_amount, 2, '.', ''), 'USD')
      : $variation->getPrice();

    // Always create a fresh donation cart — each click is a fresh intent.
    $cart = $this->cartProvider->createCart(
      self::ORDER_TYPE,
      $this->currentStore->getStore(),
      $this->currentUser,
    );

    $order_item = $this->entityTypeManager
      ->getStorage('commerce_order_item')
      ->create([
        'type' => self::ORDER_ITEM_TYPE,
        'purchased_entity' => $variation,
        'quantity' => 1,
        'unit_price' => $unit_price,
        'overridden_unit_price' => $is_custom,
      ]);
    $order_item->save();

    $this->cartManager->addOrderItem($cart, $order_item);
    return $cart;
  }

}
