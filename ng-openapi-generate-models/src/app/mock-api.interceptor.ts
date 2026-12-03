import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { delay, of, throwError } from 'rxjs';

import { API_URL } from './api-url';
// The mock data is typed with the generated models too: if the OpenAPI
// contract changes and the models are regenerated, this file stops
// compiling where the fake data no longer matches.
import { CartItem, Order, Product } from './api/ng-openapi-gen/models';

const products: Product[] = [
  { id: 'eda5cbc1-a615-4da5-ae73-4a33a9acfb6a', name: 'Mechanical keyboard', category: 'computing', price: 89.9, stock: 12, description: 'Brown switches, French layout.' },
  { id: '0b6f5b1e-3f0e-4d55-9a4c-1f2b3c4d5e6f', name: 'Wireless mouse', category: 'computing', price: 29.5, stock: 40 },
  { id: '5c1d2e3f-4a5b-4c6d-8e7f-9a0b1c2d3e4f', name: '27" monitor', category: 'computing', price: 249, stock: 3 },
  { id: '9f8e7d6c-5b4a-4392-8170-6e5d4c3b2a19', name: 'Espresso machine', category: 'kitchen', price: 179, stock: 0, description: 'Out of stock.' },
  { id: '1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d', name: 'Chef knife', category: 'kitchen', price: 45, stock: 18 },
];

const cart: CartItem[] = [];

const orders: Order[] = [
  { id: 'a1b2c3d4-e5f6-4a7b-8c9d-e0f1a2b3c4d5', items: [{ product_id: products[0].id, quantity: 1 }], total_amount: 89.9, status: 'delivered', created_at: '2026-11-02T10:15:00Z' },
  { id: 'b2c3d4e5-f6a7-4b8c-9d0e-f1a2b3c4d5e6', items: [{ product_id: products[4].id, quantity: 2 }], total_amount: 90, status: 'shipped', created_at: '2026-11-28T16:40:00Z' },
];

/**
 * Fake backend for API_URL: answers the operations of asserts/OpenAPI.json
 * from in-memory data, with a small delay to make loading states visible.
 * Requests to any other URL go through untouched.
 */
export const mockApiInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(API_URL)) {
    return next(req);
  }

  // Query parameters can arrive either as HttpParams (most generators) or
  // already serialized in the URL (hey-api): read both through a URL object.
  const url = new URL(req.urlWithParams);
  const path = url.pathname.slice(new URL(API_URL).pathname.length);
  const query = url.searchParams;
  const ok = <T>(body: T, status = 200) => of(new HttpResponse({ status, body })).pipe(delay(300));
  const fail = (status: number, message: string) =>
    throwError(() => new HttpErrorResponse({ status, statusText: message, url: req.url, error: { message } }));

  switch (`${req.method} ${path}`) {
    case 'GET /products': {
      const search = query.get('search')?.toLowerCase();
      const category = query.get('category');
      const min = query.get('min_price');
      const max = query.get('max_price');
      return ok(
        products.filter(
          (p) =>
            (!search || p.name.toLowerCase().includes(search)) &&
            (!category || p.category === category) &&
            (min === null || p.price >= Number(min)) &&
            (max === null || p.price <= Number(max)),
        ),
      );
    }
    case 'GET /cart':
      return ok([...cart]);
    case 'POST /cart/items': {
      const item = req.body as CartItem;
      const product = products.find((p) => p.id === item.product_id);
      if (!product) return fail(404, 'Product not found');
      if (product.stock < item.quantity) return fail(400, 'Not enough stock');
      const existing = cart.find((c) => c.product_id === item.product_id);
      if (existing) existing.quantity += item.quantity;
      else cart.push({ ...item });
      return ok(item, 201);
    }
    case 'GET /orders':
      return ok([...orders]);
  }

  const productMatch = path.match(/^\/products\/([^/]+)$/);
  if (req.method === 'GET' && productMatch) {
    const product = products.find((p) => p.id === productMatch[1]);
    return product ? ok(product) : fail(404, 'Product not found');
  }

  return fail(501, `Not mocked: ${req.method} ${path}`);
};
