import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, resource, signal } from '@angular/core';

// ng-openapi-gen generates:
//  - one interface per schema (models/*.ts),
//  - one tree-shakable function per operation (fn/**), with a typed
//    `<Operation>$Params` for its path/query/body parameters,
//  - an `Api` service whose `invoke(fn, params)` runs a function with the
//    configured HttpClient + root URL and returns a Promise of the body.
import { Api } from '../api/ng-openapi-gen/api';
import { cartItemsPost, ordersGet, productsGet, ProductsGet$Params } from '../api/ng-openapi-gen/functions';
import { Order, Product } from '../api/ng-openapi-gen/models';

@Component({
  selector: 'app-ng-openapi-gen-page',
  imports: [CurrencyPipe, DatePipe],
  template: `
    <div class="demo-intro">
      <p><strong>ng-openapi-gen</strong> — <code>npm run generate:ng-openapi-gen</code> → <code>src/app/api/ng-openapi-gen/</code></p>
      <p>Models + one function per operation, called with <code>api.invoke(productsGet, params)</code> (Promise) and plugged into <code>resource()</code>.</p>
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
export class NgOpenapiGenPage {
  private readonly api = inject(Api);

  protected readonly search = signal('');
  protected readonly maxPrice = signal<number | undefined>(undefined);
  protected readonly feedback = signal<{ ok: boolean; text: string } | null>(null);

  // `ProductsGet$Params` is generated from the query parameters of
  // GET /products: a typo like `maxPrice` instead of `max_price` won't compile.
  private readonly productParams = computed<ProductsGet$Params>(() => ({
    search: this.search() || undefined,
    max_price: this.maxPrice(),
  }));

  // Typed as Product[] because productsGet returns StrictHttpResponse<Array<Product>>.
  protected readonly products = resource({
    params: this.productParams,
    loader: ({ params }) => this.api.invoke(productsGet, params),
    defaultValue: [] as Product[],
  });

  protected readonly orders = resource({
    loader: () => this.api.invoke(ordersGet),
    defaultValue: [] as Order[],
  });

  // Order['status'] is the generated union 'pending' | 'confirmed' | ...:
  // a missing or unknown status is a compile error here.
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
    try {
      // The body type is CartItem: { product_id: string; quantity: number }.
      await this.api.invoke(cartItemsPost, { body: { product_id: product.id, quantity: 1 } });
      this.feedback.set({ ok: true, text: `${product.name} added to cart.` });
    } catch (e) {
      this.feedback.set({ ok: false, text: (e as HttpErrorResponse).error?.message ?? 'Error' });
    }
  }
}
