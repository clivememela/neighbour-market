import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FooterComponent } from './footer';

describe('FooterComponent', () => {
  let fixture: ComponentFixture<FooterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FooterComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(FooterComponent);
    fixture.detectChanges();
  });

  it('links the seller call to action to seller sign-up', () => {
    const sellerLink: HTMLAnchorElement = fixture.nativeElement.querySelector(
      'a[routerLink="/auth"]',
    );

    expect(sellerLink.getAttribute('href')).toBe('/auth?role=seller&mode=signup');
  });

  it('routes informational footer links to their in-app pages', () => {
    const links: NodeListOf<HTMLAnchorElement> =
      fixture.nativeElement.querySelectorAll('a[routerLink]');

    expect(Array.from(links).map((link) => link.getAttribute('href'))).toEqual([
      '/auth?role=seller&mode=signup',
      '/pages/policies',
      '/pages/terms-and-conditions',
      '/pages/help-center',
      '/pages/sitemap',
      '/pages/faq',
    ]);
  });

  it('opens News, Facebook, and YouTube externally in a safe new tab', () => {
    const externalLinks: HTMLAnchorElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('a[target="_blank"]'),
    );

    expect(externalLinks.map((link) => link.href)).toEqual([
      'https://news.google.com/search?q=E-Commerce%20Angular%20project',
      'https://www.facebook.com/search/top?q=E-Commerce%20Angular%20project',
      'https://www.youtube.com/results?search_query=E-Commerce%20Angular%20project',
    ]);
    expect(externalLinks.every((link) => link.rel === 'noopener noreferrer')).toBe(true);
  });
});
