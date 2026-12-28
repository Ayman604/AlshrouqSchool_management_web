import { RenderMode, ServerRoute } from '@angular/ssr';

// const API = 'https://alshrouq-api.runasp.net/api';

// async function ids(endpoint: string) {
//   const res = await fetch(`${API}/${endpoint}`);
//   if (!res.ok) throw new Error(`${endpoint}: ${res.status}`);
//   const body = await res.json();
//   const list = Array.isArray(body) ? body : body.data ?? body.items;
//   if (!Array.isArray(list) || list.some((x) => x.id === undefined))
//     throw new Error(`Unexpected response shape: ${endpoint}`);
//   return list.map((x) => ({ id: String(x.id) }));
// }

const pages = [
  '',
  'about',
  'team',
  'news',
  'gallery',
  'pride',
  'special-education',
  'careers',
  'contact',
  'register',
  'faq',
  'services/support'
];

// const detail = (path: string, endpoint: string): ServerRoute => ({
//   path,
//   renderMode: RenderMode.Prerender,
//   fallback: PrerenderFallback.Client,
//   getPrerenderParams: () => ids(endpoint),
// });

export const serverRoutes: ServerRoute[] = [
  ...pages.map((path): ServerRoute => ({ 
    path, 
    renderMode: RenderMode.Prerender
   })),
  // detail('news/:id', 'News'),
  // detail('pride/:id', 'OurPride'),
  // detail('team/:id', 'OurTeam'),
  // { path: '**', renderMode: RenderMode.Client },

  // SSR حقيقي لصفحات التفاصيل حتى تظهر Meta/OG لأي عنصر جديد فورًا
  { path: 'news/:id', renderMode: RenderMode.Server },
  { path: 'pride/:id', renderMode: RenderMode.Server },
  { path: 'team/:id', renderMode: RenderMode.Server },
  { path: '**', renderMode: RenderMode.Client },
];