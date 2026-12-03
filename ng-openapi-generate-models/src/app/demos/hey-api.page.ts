import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, signal } from '@angular/core';

// @hey-api/openapi-ts (plugins: typescript, sdk, client-angular, @angular/common)
// generates:
//  - types.gen.ts: models + one `<Operation>Data` type per operation
//    describing { path, query, body, url } and `<Operation>Response`,
//  - sdk.gen.ts: one function per operation, taking a single options
//    object ({ query, path, body, ... }) and returning a Promise,
//  - @angular/common.gen.ts: `<operation>Resource()` httpResource helpers
//    and `<operation>Request()` HttpRequest factories,
//  - client/: the runtime client, running on Angular's HttpClient
//    (wired in app.config.ts with provideHeyApiClient()).
import { getOrdersResource, getProductsResource } from '../api/hey-api/@angular/common.gen';
import { postCartItems } from '../api/hey-api/sdk.gen';
import type { GetProductsData, Order, Product } from '../api/hey-api/types.gen';

@Component({
  selector: 'app-hey-api-page',
  imports: [CurrencyPipe, DatePipe],
  template: `
    <div class="demo-intro">
      <p><strong>&#64;hey-api/openapi-ts</strong> — <code>npm run generate:hey-api</code> (<code>openapi-ts.config.ts</code>) → <code>src/app/api/hey-api/</code></p>
      <p>Reads: generated <code>getProductsResource(() =&gt; ({{ '{' }} query {{ '}' }}))</code> (<code>httpResource</code>). Writes: SDK function <code>postCartItems({{ '{' }} body {{ '}' }})</code> (Promise).</p>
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
        @for (p of products.value() ?? []; track p.id) {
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
        @for (o of orders.value() ?? []; track o.id) {
          <tr>
            <td>{{ o.created_at | date: 'short' }}</td>
            <td>{{ o.items.length }}</td>
            <td class="num">{{ o.total_amount | currency: 'EUR' }}</td>
            <td><span class="status">{{ statusLabel[o.status] }}</span></td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class HeyApiPage {
  protected readonly search = signal('');
  protected readonly maxPrice = signal<number | undefined>(undefined);
  protected readonly feedback = signal<{ ok: boolean; text: string } | null>(null);

  // The options function is re-evaluated reactively: changing a signal it
  // reads re-fetches. `query` is checked against GetProductsData['query'].
  // Returning undefined would mean "don't fetch" — hence `() => ({})` for
  // operations without parameters below.
  protected readonly products = getProductsResource(() => ({
    query: {
      search: this.search() || undefined,
      max_price: this.maxPrice(),
    } satisfies GetProductsData['query'],
  }));

  protected readonly orders = getOrdersResource(() => ({}));

  protected readonly statusLabel: Record<Order['status'], string> = {
    pending: 'Pending',
    confirmed: 'Confirmed',
    shipped: 'Shipped',
    delivered: 'Delivered',
  };

  protected setMaxPrice(value: string) {
    this.maxPrice.set(value === '' ? undefined : Number(value));
  }

  protected async addToCart(product: Product) {
    // SDK functions resolve to { data, error, response } by default;
    // `throwOnError: true` makes them reject instead, like a plain Promise.
    try {
      await postCartItems({ body: { product_id: product.id, quantity: 1 }, throwOnError: true });
      this.feedback.set({ ok: true, text: `${product.name} added to cart.` });
    } catch (e) {
      this.feedback.set({ ok: false, text: (e as HttpErrorResponse).error?.message ?? 'Error' });
    }
  }
}
