import { BagLineItem } from './useCommerce';
import { FINISH_SWATCHES, PRODUCT_MAP } from '../catalog/products';

/**
 * ALPHA 2.0 — Honest External Service Integration Boundaries.
 *
 * Non-negotiable policy:
 * - Never pretend a payment succeeded.
 * - Never fabricate order confirmation IDs, order histories, or support delivery receipts.
 * - Never collect or store payment-card details in browser state or localStorage.
 * - Check real environment endpoints; when unconfigured, return an explicit, honest
 *   `unconfigured` boundary result so the UI explains exactly what external service is required.
 */

export interface CheckoutCustomerDetails {
  fullName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface CheckoutSubmissionPayload {
  customer: CheckoutCustomerDetails;
  items: Array<{
    productId: string;
    sku: string;
    name: string;
    finish: string;
    finishName: string;
    unitPriceUsd: number;
    quantity: number;
    lineTotalUsd: number;
  }>;
  currency: 'USD';
  subtotalUsd: number;
  submittedAtIso: string;
}

export type CheckoutGatewayResult =
  | {
      status: 'unconfigured';
      reason: string;
      requiredEnvVar: string;
      payloadSnapshot: CheckoutSubmissionPayload;
    }
  | {
      status: 'redirect_required';
      checkoutUrl: string;
    }
  | {
      status: 'error';
      message: string;
    };

export interface SupportInquiryPayload {
  name: string;
  email: string;
  productId: string;
  topic: string;
  message: string;
  submittedAtIso: string;
}

export type SupportGatewayResult =
  | {
      status: 'unconfigured';
      reason: string;
      requiredEnvVar: string;
      payloadSnapshot: SupportInquiryPayload;
    }
  | {
      status: 'submitted';
      referenceId: string;
    }
  | {
      status: 'error';
      message: string;
    };

export interface ServiceConfigurationStatus {
  checkoutConfigured: boolean;
  ordersConfigured: boolean;
  supportConfigured: boolean;
}

function getEnvString(key: string): string {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  return (env?.[key] ?? '').trim();
}

export function getServiceConfigurationStatus(): ServiceConfigurationStatus {
  return {
    checkoutConfigured: Boolean(getEnvString('VITE_ALPHA_CHECKOUT_API_URL')),
    ordersConfigured: Boolean(getEnvString('VITE_ALPHA_ORDERS_API_URL')),
    supportConfigured: Boolean(getEnvString('VITE_ALPHA_SUPPORT_API_URL')),
  };
}

export function buildCheckoutPayload(
  customer: CheckoutCustomerDetails,
  items: BagLineItem[]
): CheckoutSubmissionPayload {
  const normalizedItems = items
    .map((line) => {
      const product = PRODUCT_MAP[line.productId];
      if (!product) return null;
      const swatch = FINISH_SWATCHES[line.finish];
      return {
        productId: product.id,
        sku: product.sku,
        name: product.name,
        finish: line.finish,
        finishName: swatch?.name ?? line.finish,
        unitPriceUsd: product.price,
        quantity: line.quantity,
        lineTotalUsd: product.price * line.quantity,
      };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const subtotalUsd = normalizedItems.reduce((sum, l) => sum + l.lineTotalUsd, 0);

  return {
    customer,
    items: normalizedItems,
    currency: 'USD',
    subtotalUsd,
    submittedAtIso: new Date().toISOString(),
  };
}

export async function submitCheckoutSession(
  customer: CheckoutCustomerDetails,
  items: BagLineItem[]
): Promise<CheckoutGatewayResult> {
  const payload = buildCheckoutPayload(customer, items);
  const endpoint = getEnvString('VITE_ALPHA_CHECKOUT_API_URL');

  if (!endpoint) {
    return {
      status: 'unconfigured',
      requiredEnvVar: 'VITE_ALPHA_CHECKOUT_API_URL',
      reason:
        'Live payment processing is not connected in this local build. No card details were collected and no order was created.',
      payloadSnapshot: payload,
    };
  }

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      return {
        status: 'error',
        message: `Checkout gateway returned HTTP ${res.status}. Please retry or verify your commerce backend.`,
      };
    }
    const data = (await res.json()) as { checkoutUrl?: string };
    if (!data.checkoutUrl) {
      return {
        status: 'error',
        message: 'Checkout gateway responded without a hosted payment session URL.',
      };
    }
    return { status: 'redirect_required', checkoutUrl: data.checkoutUrl };
  } catch (err) {
    return {
      status: 'error',
      message:
        err instanceof Error
          ? `Unable to reach checkout endpoint: ${err.message}`
          : 'Unable to reach checkout endpoint.',
    };
  }
}

export async function submitSupportInquiry(
  inquiry: Omit<SupportInquiryPayload, 'submittedAtIso'>
): Promise<SupportGatewayResult> {
  const payload: SupportInquiryPayload = {
    ...inquiry,
    submittedAtIso: new Date().toISOString(),
  };
  const endpoint = getEnvString('VITE_ALPHA_SUPPORT_API_URL');

  if (!endpoint) {
    return {
      status: 'unconfigured',
      requiredEnvVar: 'VITE_ALPHA_SUPPORT_API_URL',
      reason:
        'No live support inbox endpoint is configured in this build. Your inquiry was validated locally but has not been transmitted.',
      payloadSnapshot: payload,
    };
  }

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      return {
        status: 'error',
        message: `Support endpoint returned HTTP ${res.status}.`,
      };
    }
    const data = (await res.json()) as { referenceId?: string };
    if (!data.referenceId) {
      return {
        status: 'error',
        message: 'Support service did not return a verified ticket reference.',
      };
    }
    return { status: 'submitted', referenceId: data.referenceId };
  } catch (err) {
    return {
      status: 'error',
      message:
        err instanceof Error
          ? `Support submission failed: ${err.message}`
          : 'Support submission failed.',
    };
  }
}
