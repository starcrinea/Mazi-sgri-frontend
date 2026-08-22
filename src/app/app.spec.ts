import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the app shell', async () => {
    // Nota: el scaffold original de Angular CLI dejó aquí una aserción
    // sobre un <h1> "Hello, maziapp" que nunca existió en app.html (el
    // layout real siempre fue header/shell + router-outlet). Se corrige
    // para verificar el shell real en vez de un texto que nunca se
    // renderizaba.
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-shell')).toBeTruthy();
  });
});
