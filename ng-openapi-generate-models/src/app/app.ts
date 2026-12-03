import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  styleUrl: './app.css',
  template: `
    <header>
      <h1>OpenAPI → Angular models</h1>
      <p>
        Same screen, same contract (<code>asserts/OpenAPI.json</code>), five generators.
        Compare the component code of each page.
      </p>
      <nav>
        <a routerLink="/ng-openapi-gen" routerLinkActive="active">ng-openapi-gen</a>
        <a routerLink="/openapi-generator" routerLinkActive="active">openapi-generator</a>
        <a routerLink="/openapi-typescript" routerLinkActive="active">openapi-typescript</a>
        <a routerLink="/orval" routerLinkActive="active">orval</a>
        <a routerLink="/hey-api" routerLinkActive="active">hey-api</a>
      </nav>
    </header>
    <main><router-outlet /></main>
  `,
})
export class App {}
