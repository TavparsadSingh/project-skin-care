/**
 * Catalogue contracts shared by the storefront and any future commerce
 * backend. These are view models shaped for this site, not a mirror of a
 * provider payload. Money is always an integer number of paise.
 */

export type CurrencyCode = "INR";

/** Integer minor units of INR. 1 rupee = 100 paise. Never fractional. */
export type Paise = number & { readonly __brand: "Paise" };

export interface Money {
  readonly amount: Paise;
  readonly currency: CurrencyCode;
}

export interface ProductImage {
  readonly url: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
}

export interface ProductVariant {
  readonly id: string;
  readonly title: string;
  readonly sku: string | null;
  readonly price: Money;
  readonly compareAtPrice: Money | null;
  readonly availableForSale: boolean;
  readonly options: Readonly<Record<string, string>>;
}

export interface Product {
  readonly id: string;
  readonly handle: string;
  readonly title: string;
  readonly description: string;
  readonly categoryId: string;
  readonly images: readonly ProductImage[];
  readonly variants: readonly ProductVariant[];
  readonly tags: readonly string[];
}

export interface Category {
  readonly id: string;
  readonly handle: string;
  readonly name: string;
  readonly description: string | null;
  readonly parentId: string | null;
}

export interface ProductListParams {
  readonly categoryHandle?: string;
  readonly limit?: number;
  readonly cursor?: string | null;
}

export interface PageInfo {
  readonly hasNextPage: boolean;
  readonly endCursor: string | null;
}

export interface Paginated<T> {
  readonly items: readonly T[];
  readonly pageInfo: PageInfo;
}
