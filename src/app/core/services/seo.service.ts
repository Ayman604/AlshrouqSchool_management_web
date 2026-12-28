import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

const SITE_URL = 'https://alshoruqschool.edu.sa';
const SITE_NAME = 'مدارس الشروق النموذجية';
const DEFAULT_OG_IMAGE = `${SITE_URL}/images/hero/hero1.webp`;

@Injectable({ providedIn: 'root' })
export class SeoService {
  private title = inject(Title);
  private meta = inject(Meta);
  private doc = inject(DOCUMENT);

  set(pageTitle: string, description: string, path: string, image?: string,options?: { clearImageIfMissing?: boolean }): void {
    const normalizedPath = this.normalizePath(path);
    //const url = SITE_URL + path;
    // const url = `${SITE_URL}${normalizedPath}`;
    const url = normalizedPath === '/' ? `${SITE_URL}/` : `${SITE_URL}${normalizedPath}`;
    const fullTitle = pageTitle ? `${pageTitle} | ${SITE_NAME}` : SITE_NAME;

    this.title.setTitle(fullTitle);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:title', content: fullTitle });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:site_name', content: SITE_NAME });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    
    this.updateOgImage(image, options?.clearImageIfMissing ?? false);
    this.updateCanonical(url);
    // if (image) {
    //   this.meta.updateTag({ property: 'og:image', content: image });
    // }

    // let link = this.doc.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    // if (!link) {
    //   link = this.doc.createElement('link');
    //   link.setAttribute('rel', 'canonical');
    //   this.doc.head.appendChild(link);
    // }
    // link.setAttribute('href', url);
  }

  private normalizePath(path: string): string {
    const trimmed = (path ?? '').trim();
    if (!trimmed || trimmed === '/') {
      return '/';
    }

    const withoutQueryOrHash = trimmed.split(/[?#]/)[0];
    const collapsed = withoutQueryOrHash.replace(/\/{2,}/g, '/');
    return collapsed.startsWith('/') ? collapsed : `/${collapsed}`;
  }

  private resolveImageUrl(image: string): string {
    const trimmed = image.trim();
    if (/^https?:\/\//i.test(trimmed)) {
      return trimmed;
    }
    return `${SITE_URL}${this.normalizePath(trimmed)}`;
  }

  private updateOgImage(image: string | undefined, clearIfMissing: boolean): void {
    if (image && image.trim().length > 0) {
      const resolved = this.resolveImageUrl(image);
      this.meta.updateTag({ property: 'og:image', content: resolved });
      this.meta.updateTag({ name: 'twitter:image', content: resolved });
      return;
    }

    if (clearIfMissing) {
      this.meta.removeTag("property='og:image'");
      this.meta.removeTag("name='twitter:image'");
      return;
    }

    this.meta.updateTag({ property: 'og:image', content: DEFAULT_OG_IMAGE });
    this.meta.updateTag({ name: 'twitter:image', content: DEFAULT_OG_IMAGE });
  }

  private updateCanonical(url: string): void {
    let link = this.doc.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.doc.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.doc.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }
}