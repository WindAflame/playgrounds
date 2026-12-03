import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'ng-openapi-gen' },
  {
    path: 'ng-openapi-gen',
    title: 'ng-openapi-gen',
    loadComponent: () => import('./demos/ng-openapi-gen.page').then((m) => m.NgOpenapiGenPage),
  },
  {
    path: 'openapi-generator',
    title: 'openapi-generator (typescript-angular)',
    loadComponent: () => import('./demos/openapi-generator.page').then((m) => m.OpenapiGeneratorPage),
  },
  {
    path: 'openapi-typescript',
    title: 'openapi-typescript',
    loadComponent: () => import('./demos/openapi-typescript.page').then((m) => m.OpenapiTypescriptPage),
  },
  {
    path: 'orval',
    title: 'orval',
    loadComponent: () => import('./demos/orval.page').then((m) => m.OrvalPage),
  },
  {
    path: 'hey-api',
    title: '@hey-api/openapi-ts',
    loadComponent: () => import('./demos/hey-api.page').then((m) => m.HeyApiPage),
  },
];
