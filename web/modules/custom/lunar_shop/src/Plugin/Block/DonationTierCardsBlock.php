<?php

declare(strict_types=1);

namespace Drupal\lunar_shop\Plugin\Block;

use Drupal\commerce_product\Entity\ProductVariationInterface;
use Drupal\Core\Access\CsrfTokenGenerator;
use Drupal\Core\Block\Attribute\Block;
use Drupal\Core\Block\BlockBase;
use Drupal\Core\Entity\EntityTypeManagerInterface;
use Drupal\Core\Plugin\ContainerFactoryPluginInterface;
use Drupal\Core\Session\SessionManagerInterface;
use Drupal\Core\StringTranslation\TranslatableMarkup;
use Drupal\commerce_price\Price;
use Drupal\lunar_shop\Service\DonationOrderFactory;
use Symfony\Component\DependencyInjection\ContainerInterface;
use Symfony\Component\HttpFoundation\RequestStack;

/**
 * Renders donation tier cards from active donation product variations.
 */
#[Block(
  id: 'lunar_shop_donation_tier_cards',
  admin_label: new TranslatableMarkup('Donation Tier Cards'),
  category: new TranslatableMarkup('Lunar Shop'),
)]
final class DonationTierCardsBlock extends BlockBase implements ContainerFactoryPluginInterface {

  /**
   * Constructs a DonationTierCardsBlock object.
   *
   * @param array<string, mixed> $configuration
   *   Plugin configuration.
   * @param string $plugin_id
   *   The plugin ID.
   * @param array<string, mixed> $plugin_definition
   *   The plugin implementation definition.
   * @param \Drupal\Core\Entity\EntityTypeManagerInterface $entityTypeManager
   *   Entity type manager.
   * @param \Drupal\Core\Access\CsrfTokenGenerator $csrfTokenGenerator
   *   CSRF token generator.
   * @param \Drupal\Core\Session\SessionManagerInterface $sessionManager
   *   Session manager.
   * @param \Symfony\Component\HttpFoundation\RequestStack $requestStack
   *   Request stack.
   */
  public function __construct(
    array $configuration,
    string $plugin_id,
    array $plugin_definition,
    private readonly EntityTypeManagerInterface $entityTypeManager,
    private readonly CsrfTokenGenerator $csrfTokenGenerator,
    private readonly SessionManagerInterface $sessionManager,
    private readonly RequestStack $requestStack,
  ) {
    parent::__construct($configuration, $plugin_id, $plugin_definition);
  }

  /**
   * {@inheritdoc}
   *
   * @param \Symfony\Component\DependencyInjection\ContainerInterface $container
   *   The service container.
   * @param array<string, mixed> $configuration
   *   Plugin configuration.
   * @param string $plugin_id
   *   The plugin ID.
   * @param mixed $plugin_definition
   *   The plugin implementation definition.
   */
  public static function create(
    ContainerInterface $container,
    array $configuration,
    $plugin_id,
    $plugin_definition,
  ): self {
    if (!is_array($plugin_definition)) {
      throw new \LogicException('Donation tier cards block definition must be an array.');
    }
    /** @var array<string, mixed> $plugin_definition */

    return new self(
      $configuration,
      $plugin_id,
      $plugin_definition,
      $container->get('entity_type.manager'),
      $container->get('csrf_token'),
      $container->get('session_manager'),
      $container->get('request_stack'),
    );
  }

  /**
   * {@inheritdoc}
   *
   * @return array<string, mixed>
   *   Donation tier card render array.
   */
  public function build(): array {
    $this->sessionManager->start();
    $this->requestStack->getCurrentRequest()?->getSession()->set('lunar_shop_donation_form', TRUE);

    $variation_storage = $this->entityTypeManager->getStorage('commerce_product_variation');
    $variation_ids = $variation_storage->getQuery()
      ->accessCheck(TRUE)
      ->condition('type', DonationOrderFactory::VARIATION_TYPE)
      ->condition('status', 1)
      ->execute();

    /** @var \Drupal\commerce_product\Entity\ProductVariationInterface[] $variations */
    $variations = array_values($variation_storage->loadMultiple($variation_ids));
    usort($variations, $this->sortVariations(...));

    $tiers = array_map($this->buildTier(...), $variations);

    return [
      '#theme' => 'lunar_shop_donation_tier_cards',
      '#tiers' => $tiers,
      '#csrf_token' => $this->csrfTokenGenerator->get(DonationOrderFactory::CSRF_TOKEN_VALUE),
      '#cache' => [
        'tags' => ['commerce_product_variation_list:donation'],
        'contexts' => ['session'],
      ],
    ];
  }

  /**
   * Sorts fixed donation tiers by price and keeps custom amount last.
   */
  private function sortVariations(ProductVariationInterface $a, ProductVariationInterface $b): int {
    if ($a->getSku() === DonationOrderFactory::CUSTOM_SKU) {
      return 1;
    }
    if ($b->getSku() === DonationOrderFactory::CUSTOM_SKU) {
      return -1;
    }
    return (float) $this->getVariationPrice($a)->getNumber() <=> (float) $this->getVariationPrice($b)->getNumber();
  }

  /**
   * Builds render data for a donation variation.
   *
   * @return array<string, bool|int|string>
   *   The tier data consumed by the internal donation block template.
   */
  private function buildTier(ProductVariationInterface $variation): array {
    $is_custom = $variation->getSku() === DonationOrderFactory::CUSTOM_SKU;
    $price_label = $this->formatPriceLabel((float) $this->getVariationPrice($variation)->getNumber());

    return [
      'tier_name' => (string) $variation->label(),
      'price_display' => $is_custom ? '' : $price_label,
      'variation_id' => (int) $variation->id(),
      'is_custom' => $is_custom,
      'custom_min' => DonationOrderFactory::MIN_AMOUNT,
      'custom_max' => DonationOrderFactory::MAX_AMOUNT,
      'cta_label' => $is_custom ? (string) $this->t('Donate') : (string) $this->t('Donate @price', ['@price' => $price_label]),
    ];
  }

  /**
   * Formats a price amount for compact tier labels.
   */
  private function formatPriceLabel(float $amount): string {
    return '$' . rtrim(rtrim(number_format($amount, 2, '.', ''), '0'), '.');
  }

  /**
   * Gets a variation price or fails loudly for invalid donation data.
   */
  private function getVariationPrice(ProductVariationInterface $variation): Price {
    $price = $variation->getPrice();
    if ($price === NULL) {
      throw new \LogicException(sprintf('Donation variation %s has no price.', $variation->id()));
    }
    return $price;
  }

}
