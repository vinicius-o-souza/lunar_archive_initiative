<?php

declare(strict_types=1);

namespace Drupal\lunar_shop\Controller;

use Drupal\Core\Access\CsrfTokenGenerator;
use Drupal\Core\Controller\ControllerBase;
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

  public function __construct(
    private readonly DonationOrderFactory $donationOrderFactory,
    private readonly CsrfTokenGenerator $csrfTokenGenerator,
  ) {}

  /**
   * {@inheritdoc}
   */
  public static function create(ContainerInterface $container): self {
    return new self(
      $container->get('lunar_shop.donation_order_factory'),
      $container->get('csrf_token'),
    );
  }

  /**
   * Starts a donation checkout from a submitted donation tier form.
   */
  public function start(Request $request): RedirectResponse {
    // 1. Validate CSRF token.
    $token = (string) $request->request->get('form_token', '');
    if (!$this->csrfTokenGenerator->validate($token, DonationOrderFactory::CSRF_TOKEN_VALUE)) {
      throw new AccessDeniedHttpException('Invalid donation form token.');
    }

    // 2. Load + validate variation.
    $variation_id = (int) $request->request->get('variation_id', 0);
    $variation = $this->donationOrderFactory->loadDonationVariation($variation_id);
    if (!$variation) {
      $this->messenger()->addError($this->t('That donation tier is not available. Please pick another option.'));
      return $this->redirectToDonate();
    }

    // 3. If custom, validate amount.
    $custom_amount = NULL;
    if ($variation->getSku() === DonationOrderFactory::CUSTOM_SKU) {
      $custom_amount = $this->donationOrderFactory->validateCustomAmount(
        $request->request->get('amount'),
      );
      if ($custom_amount === NULL) {
        $this->messenger()->addError($this->t(
          'Please enter a donation amount between $@min and $@max.',
          ['@min' => DonationOrderFactory::MIN_AMOUNT, '@max' => number_format(DonationOrderFactory::MAX_AMOUNT)],
        ));
        return $this->redirectToDonate();
      }
    }

    // 4. Create donation order + redirect.
    $order = $this->donationOrderFactory->createDonationOrder($variation, $custom_amount);
    return new RedirectResponse(
      Url::fromRoute('commerce_checkout.form', ['commerce_order' => $order->id()])->setAbsolute()->toString(),
      303,
    );
  }

  /**
   * Redirects back to the standalone donation page.
   */
  private function redirectToDonate(): RedirectResponse {
    return new RedirectResponse(Url::fromUserInput('/donate')->setAbsolute()->toString(), 303);
  }

}
