import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';

// openapi-generator (typescript-angular) generates:
//  - one interface per schema (model/*.ts); with `stringEnums: true`
//    (openapitools.json) enums become real TS enums (OrderStatusEnum.Shipped),
//  - one injectable service per tag with one method per operation,
//    returning an Observable. The spec has no tags, so everything lands in
//    `DefaultService`, and the method names come from path + method
//    because the spec has no operationId (productsGet, cartItemsPost...).
import { CartItem, DefaultService, Order, OrderStatusEnum, Product } from '../api/openapi-generator';

@Component({
  selector: 'app-openapi-generator-page',
  imports: [CurrencyPipe, DatePipe],
  template: `
    <div class="demo-intro">
      <p><strong>openapi-generator</strong> (<code>typescript-angular</code>) — <code>npm run generate:openapi-generator</code> → <code>src/app/api/openapi-generator/</code></p>
      <p>Classic Angular services returning Observables (<code>service.productsGet(category, search, min, max)</code>), plugged into <code>rxResource()</code>. Needs Java, or Docker as configured here.</p>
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
              <span class="status">{{ o.status }}</span>
              @if (o.status === Status.Shipped) { 🚚 }
            </td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class OpenapiGeneratorPage {
  private readonly api = inject(DefaultService);

  protected readonly Status = OrderStatusEnum;
  protected readonly search = signal('');
  protected readonly maxPrice = signal<number | undefined>(undefined);
  protected readonly feedback = signal<{ ok: boolean; text: string } | null>(null);

  // Query parameters are positional arguments here:
  // productsGet(category?, search?, minPrice?, maxPrice?).
  protected readonly products = rxResource({
    params: () => ({ search: this.search() || undefined, max: this.maxPrice() }),
    stream: ({ params }) => this.api.productsGet(undefined, params.search, undefined, params.max),
    defaultValue: [] as Product[],
  });

  protected readonly orders = rxResource({
    stream: () => this.api.ordersGet(),
    defaultValue: [] as Order[],
  });

  protected setMaxPrice(value: string) {
    this.maxPrice.set(value === '' ? undefined : Number(value));
  }

  protected addToCart(product: Product) {
    const item: CartItem = { product_id: product.id, quantity: 1 };
    this.api.cartItemsPost(item).subscribe({
      next: () => this.feedback.set({ ok: true, text: `${product.name} added to cart.` }),
      error: (e: HttpErrorResponse) => this.feedback.set({ ok: false, text: e.error?.message ?? 'Error' }),
    });
  }
}
