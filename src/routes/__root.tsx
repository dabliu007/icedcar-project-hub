import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { CartProvider } from "@/components/store/cart-context";
import { MetaPixel } from "@/components/meta-pixel";
import { captureUtms } from "@/lib/utm";
import { GoogleAdsTag } from "@/components/google-ads-tag";
import { StorePresence } from '@/components/store/store-presence';
import { CheckoutNavigator } from '@/components/store/checkout-navigator';
import { BlackNovemberPopup } from '@/components/store/black-november-popup';
import { supabase } from '@/integrations/supabase/client';

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#202528" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "apple-touch-icon", href: "/apple-icon.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "dns-prefetch", href: "https://www.googletagmanager.com" },
      { rel: "dns-prefetch", href: "https://cdn.utmify.com.br" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600..800&family=Manrope:wght@400;500;600;700;800&display=swap" },
    ],
    scripts: [
      {
        // Runs before the app bundle: if a stale tab requests a chunk that no longer exists
        // (after a deploy/restart), reload once to fetch fresh files instead of blanking.
        children:
          '(function(){var k="icecar-chunk-reload";function r(e){try{if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,"1");}catch(_){/* still reload */}if(e&&e.preventDefault)e.preventDefault();location.reload();}function m(x){return String((x&&x.message)||x||"");}window.addEventListener("vite:preloadError",r);window.addEventListener("unhandledrejection",function(e){if(/Importing a module script failed|Failed to fetch dynamically imported module|error loading dynamically imported module/i.test(m(e.reason)))r(e);});window.addEventListener("error",function(e){if(/Failed to fetch dynamically imported module|Importing a module script failed/i.test(m(e.error)||m(e.message)))r(e);},true);setTimeout(function(){try{sessionStorage.removeItem(k);}catch(_){/* ignore */}},10000);})();',
      },
      {
        children:
          'window.pixelId="6ad12e069cd6b4c48d96a855";(function(){var s=document.createElement("script");s.src="https://cdn.utmify.com.br/scripts/pixel/pixel.js";s.async=true;s.defer=true;document.head.appendChild(s);})();',
      },
      {
        src: "https://cdn.utmify.com.br/scripts/utms/latest.js",
        async: true,
        defer: true,
        "data-utmify-prevent-xcod-sck": "",
        "data-utmify-prevent-subids": "",
      } as any,
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className="overflow-x-clip bg-white">
      <head>
        <HeadContent />
      </head>
      <body className="overflow-x-clip font-sans antialiased">
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  useEffect(() => {
    // After a new deploy/restart, old cached chunks vanish; reload once to fetch fresh files.
    const reloadOnce = (event: Event) => {
      const key = 'icecar-chunk-reload';
      try {
        if (sessionStorage.getItem(key)) return;
        sessionStorage.setItem(key, '1');
      } catch { /* storage blocked: still reload */ }
      event.preventDefault?.();
      window.location.reload();
    };
    const onRejection = (event: PromiseRejectionEvent) => {
      const msg = String((event.reason as Error)?.message ?? event.reason ?? '');
      if (/Importing a module script failed|Failed to fetch dynamically imported module|error loading dynamically imported module/i.test(msg)) reloadOnce(event);
    };
    window.addEventListener('vite:preloadError', reloadOnce);
    window.addEventListener('unhandledrejection', onRejection);
    const clear = window.setTimeout(() => { try { sessionStorage.removeItem('icecar-chunk-reload'); } catch { /* ignore */ } }, 10000);
    return () => {
      window.removeEventListener('vite:preloadError', reloadOnce);
      window.removeEventListener('unhandledrejection', onRejection);
      window.clearTimeout(clear);
    };
  }, []);
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(event => {
      if (!['SIGNED_IN', 'SIGNED_OUT', 'USER_UPDATED'].includes(event)) return;
      void router.invalidate();
      if (event !== 'SIGNED_OUT') void queryClient.invalidateQueries();
    });
    return () => subscription.unsubscribe();
  }, [router, queryClient]);
  const locationHref = useRouterState({ select: (state) => state.location.href });
  useEffect(() => {
    captureUtms();
  }, [locationHref]);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <CartProvider>
        <StorePresence />
        <Outlet />
        <CheckoutNavigator />
        <BlackNovemberPopup />
      </CartProvider>
      <MetaPixel />
      <GoogleAdsTag />
    </QueryClientProvider>
  );
}
