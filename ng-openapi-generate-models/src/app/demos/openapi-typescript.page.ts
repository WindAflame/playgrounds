import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpClient, HttpErrorResponse, httpResource } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';

import { API_URL } from '../api-url';
// openapi-typescript generates ONE declaration file (schema.d.ts): types
// only, zero runtime code. `components['schemas']` holds the models and
// `paths` describes every operation (params, body, responses per status).
// You write the HTTP calls yourself, with HttpClient / httpResource.
import type { components, paths } from '../api/openapi-typescript/schema';

// Readable aliases over the generated types.
type Product = components['schemas']['Product'];
type Order = components['schemas']['Order'];
type ProductsQuery = NonNullable<paths['/products']['get']['parameters']['query']>;
type ProductsResponse = paths['/products']['get']['responses'][200]['content']['application/json'];
type OrdersResponse = paths['/orders']['get']['responses'][200]['content']['application/json'];
type AddCartItemBody = paths['/cart/items']['post']['requestBody']['content']['application/json'];

@Component({
  selector: 'app-openapi-typescript-page',
  imports: [CurrencyPipe, DatePipe],
  template: `
    <div class="demo-intro">
      <p><strong>openapi-typescript</strong> — <code>npm run generate:openapi-typescript</code> → <code>src/app/api/openapi-typescript/schema.d.ts</code></p>
      <p>Types only: the calls are written by hand with <code>httpResource&lt;ProductsResponse&gt;()</code> / <code>HttpClient</code>, typed from <code>paths</code> and <code>components</code>.</p>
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
            <td><span class="status">{{ statusLabel[o.status] }}</span></td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class OpenapiTypescriptPage {
  private readonly http = inject(HttpClient);

  protected readonly search = signal('');
  protected readonly maxPrice = signal<number | undefined>(undefined);
  protected readonly feedback = signal<{ ok: boolean; text: string } | null>(null);

  // The URL is a plain string: nothing checks that '/products' exists or
  // that its response really is ProductsResponse — only the query object
  // below is checked against the spec.
  protected readonly products = httpResource<ProductsResponse>(
    () => {
      const query: ProductsQuery = { search: this.search() || undefined, max_price: this.maxPrice() };
      return { url: `${API_URL}/products`, params: withoutUndefined(query) };
    },
    { defaultValue: [] },
  );

  protected readonly orders = httpResource<OrdersResponse>(() => `${API_URL}/orders`, { defaultValue: [] });

  protected readonly statusLabel: Record<Order['status'], string> = {
    pending: 'Pending',
    confirmed: 'Confirmed',
    shipped: 'Shipped',
    delivered: 'Delivered',
  };

  protected setMaxPrice(value: string) {
    this.maxPrice.set(value === '' ? undefined : Number(value));
  }

  protected addToCart(product: Product) {
    const body: AddCartItemBody = { product_id: product.id, quantity: 1 };
    this.http.post(`${API_URL}/cart/items`, body).subscribe({
      next: () => this.feedback.set({ ok: true, text: `${product.name} added to cart.` }),
      error: (e: HttpErrorResponse) => this.feedback.set({ ok: false, text: e.error?.message ?? 'Error' }),
    });
  }
}

/** HttpParams rejects `undefined` values: drop them first. */
function withoutUndefined<T extends object>(obj: T): Record<string, string | number | boolean> {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined));
}
