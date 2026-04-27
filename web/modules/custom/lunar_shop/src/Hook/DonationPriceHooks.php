<?php

declare(strict_types=1);

namespace Drupal\lunar_shop\Hook;

use Drupal\commerce_price\Price;
use Drupal\Core\Entity\EntityTypeManagerInterface;
use Drupal\Core\Form\FormStateInterface;
use Drupal\Core\Hook\Attribute\Hook;

/**
 * Form alter + submit handler for the Custom Amount donation variation.
 *
 * When a shopper selects the `donation-custom` variation on the Commerce
 * add-to-cart form, a numeric amount input is exposed. On submit, the entered
 * value replaces the variation's base price on the order item using the
 * "overridden" flag so Commerce's ChainPriceResolver leaves it alone.
 */
final class DonationPriceHooks {

  private const CUSTOM_SKU = 'donation-custom';
  private const FIELD_KEY = 'lunar_shop_custom_amount';
  private const MIN_AMOUNT = 1;
  private const MAX_AMOUNT = 10000;

  public function __construct(
    private readonly EntityTypeManagerInterface $entityTypeManager,
  ) {}

  #[Hook('form_commerce_order_item_add_to_cart_form_alter')]
  public function addToCartFormAlter(array &$form, FormStateInterface $form_state): void {
    if (!$this->selectedVariationIsCustom($form_state)) {
      return;
    }

    $form[self::FIELD_KEY] = [
      '#type' => 'number',
      '#title' => t('Donation amount (USD)'),
      '#description' => t('Enter any amount from @min to @max.', [
        '@min' => '$' . self::MIN_AMOUNT,
        '@max' => '$' . number_format(self::MAX_AMOUNT),
      ]),
      '#min' => self::MIN_AMOUNT,
      '#max' => self::MAX_AMOUNT,
      '#step' => 0.01,
      '#required' => TRUE,
      '#weight' => 5,
    ];

    // Prepend our submit handler so the override runs before Commerce saves
    // the order item.
    if (isset($form['actions']['submit']['#submit'])) {
      array_unshift(
        $form['actions']['submit']['#submit'],
        [self::class, 'overrideUnitPrice'],
      );
    }
    else {
      $form['actions']['submit']['#submit'] = [
        [self::class, 'overrideUnitPrice'],
        ...($form['#submit'] ?? []),
      ];
    }
  }

  /**
   * Static submit handler — Drupal calls this via the #submit array.
   */
  public static function overrideUnitPrice(array &$form, FormStateInterface $form_state): void {
    $service = \Drupal::service('lunar_shop.donation_price_hooks');
    assert($service instanceof self);
    $service->applyCustomAmount($form_state);
  }

  private function applyCustomAmount(FormStateInterface $form_state): void {
    if (!$this->selectedVariationIsCustom($form_state)) {
      return;
    }

    $amount = $form_state->getValue(self::FIELD_KEY);
    if (!is_numeric($amount)) {
      return;
    }

    $amount = (float) $amount;
    if ($amount < self::MIN_AMOUNT || $amount > self::MAX_AMOUNT) {
      return;
    }

    $order_item = $form_state->getFormObject()->getEntity();
    $order_item->setUnitPrice(new Price(number_format($amount, 2, '.', ''), 'USD'), TRUE);
  }

  private function selectedVariationIsCustom(FormStateInterface $form_state): bool {
    $variation_id = $form_state->get('selected_variation');
    if (!$variation_id) {
      return FALSE;
    }

    $variation = $this->entityTypeManager
      ->getStorage('commerce_product_variation')
      ->load($variation_id);

    return $variation && $variation->getSku() === self::CUSTOM_SKU;
  }

}
