import type {
  Category,
  Paginated,
  Product,
  ProductListParams,
} from "./types";

/**
 * Provisional catalogue boundary. There is deliberately no implementation in
 * this phase: no mock adapter, no fetch calls, no backend. The first real
 * read path will implement this interface behind a Medusa adapter without
 * changing the UI.
 *
 * Replace or amend this contract when the first adapter exists; it has no
 * consumers yet, so it is not yet a stable API.
 */
export interface CatalogGateway {
  listCategories(): Promise<readonly Category[]>;
  listProducts(params?: ProductListParams): Promise<Paginated<Product>>;
  getProductByHandle(handle: string): Promise<Product | null>;
}
