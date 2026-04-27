<?php

declare(strict_types=1);

namespace Drupal\lunar_shop\Controller;

use Drupal\Core\Access\CsrfTokenGenerator;
use Drupal\Core\Controller\ControllerBase;
use Drupal\Core\Messenger\MessengerInterface;
use Drupal\Core\Url;
use Drupal\lunar_shop\Service\DonationOrderFactory;
use Symfony\Component\DependencyInjection\ContainerInterface;
use Symfony\Component\HttpFoundation\RedirectResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;

/**
 * Handles POST /donate/start: creates a donation order, redirects to checkout.
 */
final class DonationController extends ControllerBase {

  public const CSRF_TOKEN_VALUE = 'lunar_shop.donate-start';

  public function __construct(
    private readonly DonationOrderFactory $donationOrderFactory,
    private readonly CsrfTokenGenerator $csrfTokenGenerator,
    private readonly MessengerInterface $shopMessenger,
  ) {}

  public static function create(ContainerInterface $container): self {
    return new self(
      $container->get('lunar_shop.donation_order_factory'),
      $container->get('csrf_token'),
      $container->get('messenger'),
    );
  }

  public function start(Request $request): RedirectResponse {
    // 1. Validate CSRF token.
    $token = (string) $request->request->get('form_token', '');
    if (!$this->csrfTokenGenerator->validate($token, self::CSRF_TOKEN_VALUE)) {
      throw new AccessDeniedHttpException('Invalid form token.');
    }

    // 2. Load + validate variation.
    $variation_id = (int) $request->request->get('variation_id', 0);
    $variation = $this->donationOrderFactory->loadDonationVariation($variation_id);
    if (!$variation) {
      $this->shopMessenger->addError($this->t('That donation tier is not available. Please pick another option.'));
      return $this->redirectToDonate();
    }

    // 3. If custom, validate amount.
    $custom_amount = NULL;
    if ($variation->getSku() === DonationOrderFactory::CUSTOM_SKU) {
      $custom_amount = $this->donationOrderFactory->validateCustomAmount(
        $request->request->get('amount'),
      );
      if ($custom_amount === NULL) {
        $this->shopMessenger->addError($this->t(
          'Please enter a donation amount between $@min and $@max.',
          ['@min' => DonationOrderFactory::MIN_AMOUNT, '@max' => number_format(DonationOrderFactory::MAX_AMOUNT)],
        ));
        return $this->redirectToDonate();
      }
    }

    // 4. Create donation order + redirect.
    $order = $this->donationOrderFactory->createDonationOrder($variation, $custom_amount);
    return new RedirectResponse(
      Url::fromRoute('commerce_checkout.form', ['commerce_order' => $order->id()])->toString(),
    );
  }

  private function redirectToDonate(): RedirectResponse {
    return new RedirectResponse(Url::fromUserInput('/donate')->toString());
  }

}
