import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, withHashLocation } from '@angular/router';
import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';

// Every fresh load / reload starts on the hero (Home), even if the URL points at a section.
// replaceState swaps the URL without adding a history entry, before the router reads it.
if (location.hash && location.hash !== '#/') {
  history.replaceState(history.state, '', `${location.pathname}${location.search}#/`);
}

// Hash routing (#/about) works on any static host with no server rewrite rules.
bootstrapApplication(AppComponent, { providers: [provideRouter(routes, withHashLocation())] })
  .catch((err) => console.error(err));
