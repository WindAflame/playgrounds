import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';

// orval (client: 'angular', retrievalClient: 'both') generates:
//  - one type per schema (model/*.ts); enums are a union type + a const
//    object of the same name (OrderStatus.shipped),
//  - one type per operation input, e.g. GetProductsParams for the query,
//  - api.resource.ts: one httpResource() helper per GET operation, taking
//    its parameters as a Signal → re-fetches automatically when they change,
//  - api.service.ts: one injectable service with one method per operation
//    (Observable), used here for the POST,
//  - api.base-url.ts: the ECOMMERCE_BASE_URL token + provideEcommerceBaseUrl().
import { getOrdersResource, getProductsResource } from '../api/orval/api.resource';
import { ECommerceAPIService } from '../api/orval/api.service';
import { GetProductsParams, Order, OrderStatus, Product } from '../api/orval/model';

@Component({
  selector: 'app-orval-page',
  imports: [CurrencyPipe, DatePipe],
  template: `
    <div class="demo-intro">
      <p><strong>orval</strong> — <code>npm run generate:orval</code> (<code>orval.config.ts</code>) → <code>src/app/api/orval/</code></p>
      <p>Reads: generated <code>getProductsResource(paramsSignal)</code> (<code>httpResource</code>, no wiring at all). Writes: <code>ECommerceAPIService.postCartItems(item)</code> (Observable).</p>
    </div>

    <div class="filters">
      <label>Search <input [value]="search()" (input)="search.set($any($event.target).value)" /></label>
      <label>Max price <input type="number" [value]="maxPrice() ?? ''" (input)="setMaxPrice($any($event.target).value)" /></label>
    </div>

    <h2>Products</h2>
    @if (products.isLoading()) { <p>Loading…</p> }
    @if (products.error(); as err) { <p class="error">{{ err.message }}</p> }
    <table>
      <thead><tr><th>Name</th><th>Category</th><th class="num">Price</th><th class="num">Stock</th><th></th></tr></thead>
      <tbody>
        @for (p of products.value(); track p.id) {
          <tr>
            <td>{{ p.name }}</td>
            <td>{{ p.category }}</td>
            <td class="num">{{ p.price | currency: 'EUR' }}</td>
            <td class="num">{{ p.stock }}</td>
            <td><button (click)="addToCart(p)" [disabled]="p.stock === 0">Add to cart</button></td>
          </tr>
        }
      </tbody>
    </table>
    @if (feedback(); as msg) { <p [class]="msg.ok ? 'feedback' : 'error'">{{ msg.text }}</p> }

    <h2>Orders</h2>
    <table>
      <thead><tr><th>Date</th><th>Items</th><th class="num">Total</th><th>Status</th></tr></thead>
      <tbody>
        @for (o of orders.value(); track o.id) {
          <tr>
            <td>{{ o.created_at | date: 'short' }}</td>
            <td>{{ o.items.length }}</td>
            <td class="num">{{ o.total_amount | currency: 'EUR' }}</td>
            <td>
              <span class="status">{{ statusLabel[o.status] }}</span>
              @if (o.status === Status.shipped) { 🚚 }
            </td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class OrvalPage {
  private readonly api = inject(ECommerceAPIService);

  protected readonly Status = OrderStatus;
  protected readonly search = signal('');
  protected readonly maxPrice = signal<number | undefined>(undefined);
  protected readonly feedback = signal<{ ok: boolean; text: string } | null>(null);

  // GetProductsParams is generated from the query parameters of GET /products.
  private readonly productParams = computed<GetProductsParams>(() => ({
    search: this.search() || undefined,
    max_price: this.maxPrice(),
  }));

  // Generated httpResource: URL, base URL and response type (Product[]) are
  // handled by orval; it re-fetches whenever productParams() changes.
  protected readonly products = getProductsResource(this.productParams, { defaultValue: [] as Product[] });
  protected readonly orders = getOrdersResource({ defaultValue: [] as Order[] });

  protected readonly statusLabel: Record<OrderStatus, string> = {
    pending: 'Pending',
    confirmed: 'Confirmed',
    shipped: 'Shipped',
    delivered: 'Delivered',
  };

  protected setMaxPrice(value: string) {
    this.maxPrice.set(value === '' ? undefined : Number(value));
  }

  protected addToCart(product: Product) {
    // Body typed as CartItem: { product_id: string; quantity: number }.
    this.api.postCartItems({ product_id: product.id, quantity: 1 }).subscribe({
      next: () => this.feedback.set({ ok: true, text: `${product.name} added to cart.` }),
      error: (e: HttpErrorResponse) => this.feedback.set({ ok: false, text: e.error?.message ?? 'Error' }),
    });
  }
}
