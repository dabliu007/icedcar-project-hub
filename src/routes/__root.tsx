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
import { OpenAiPixel } from "@/components/openai-pixel";
import { captureUtms, updateTrackingPermission } from "@/lib/utm";
import { GoogleAdsTag } from "@/components/google-ads-tag";
import { StorePresence } from '@/components/store/store-presence';
import { CheckoutNavigator } from '@/components/store/checkout-navigator';
import { supabase } from '@/integrations/supabase/client';
import { storePricingQuery } from '@/lib/pricing.functions';
import { PricingProvider } from '@/components/store/pricing-provider';
import { AdCookieNotice } from '@/components/store/ad-cookie-notice';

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
  loader: ({ context }) => context.queryClient.ensureQueryData(storePricingQuery()),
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
        // Private admin link (/admin?CODE): keep the code on this device and strip it from the
        // address bar before analytics scripts can read the URL. The server still requires login.
        children:
          '(function(){try{var p=location.pathname,q=location.search.slice(1);if(/^\\/(admin|auth)(\\/|$)/.test(p)&&/^[a-f0-9]{24}$/.test(q)){localStorage.setItem("icecar-admin-key",q);history.replaceState(history.state,"",p+location.hash);}}catch(_){/* ignore */}})();',
      },
      {
        // Runs before the app bundle: if a stale tab requests a chunk that no longer exists
        // (after a deploy/restart), reload with a short backoff (up to 4 tries per minute) so a
        // reload that lands mid-restart retries instead of leaving a blank screen.
        // The app clears the counter once it has mounted successfully.
        children:
          '(function(){var k="icecar-chunk-reload",busy=false;function g(){try{var v=JSON.parse(sessionStorage.getItem(k)||"null");if(v&&Date.now()-v.t<60000)return v;}catch(_){/* ignore */}return{n:0,t:Date.now()};}function r(e){if(e&&e.preventDefault)e.preventDefault();if(busy)return;var s=g();if(s.n>=4)return;busy=true;s.n++;try{sessionStorage.setItem(k,JSON.stringify(s));}catch(_){/* still reload */}setTimeout(function(){location.reload();},600*s.n);}function m(x){return String((x&&x.message)||x||"");}var re=/Importing a module script failed|Failed to fetch dynamically imported module|error loading dynamically imported module/i;window.addEventListener("vite:preloadError",r);window.addEventListener("unhandledrejection",function(e){if(re.test(m(e.reason)))r(e);});window.addEventListener("error",function(e){if(re.test(m(e.error)||m(e.message)))r(e);},true);})();',
      },
      {
        children:
          'window.pixelId="6ad12e069cd6b4c48d96a855";(function(){var s=document.createElement("script");s.src="https://cdn.utmify.com.br/scripts/pixel/pixel.js";s.async=true;s.defer=true;document.head.appendChild(s);})();',
      },
      {
        // O script de UTMs da UTMify reescreve todos os links da página. Ele só é carregado quando o
        // visitante chega de campanha (UTM ou click ID): quem vem do Google orgânico, inclusive o robô
        // do Google, vê links limpos, sem centenas de URLs duplicadas com ?utm_source=organic.
        children:
          '(function(){try{if(!/[?&](utm_[a-z]+|gclid|gbraid|wbraid|fbclid|ttclid|src|sck|xcod)=/i.test(location.search))return;var s=document.createElement("script");s.src="https://cdn.utmify.com.br/scripts/utms/latest.js";s.async=true;s.defer=true;s.setAttribute("data-utmify-prevent-xcod-sck","");s.setAttribute("data-utmify-prevent-subids","");document.head.appendChild(s);}catch(_){/* ignore */}})();',
      },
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
    // The app mounted, so the stale-chunk reload counter (inline head script) can reset.
    const clear = window.setTimeout(() => { try { sessionStorage.removeItem('icecar-chunk-reload'); } catch { /* ignore */ } }, 5000);
    return () => window.clearTimeout(clear);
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
  useEffect(() => {
    window.addEventListener('icecar-ad-consent-change', updateTrackingPermission);
    return () => window.removeEventListener('icecar-ad-consent-change', updateTrackingPermission);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <PricingProvider><CartProvider>
        <StorePresence />
        <Outlet />
        <CheckoutNavigator />
        <AdCookieNotice />
      </CartProvider></PricingProvider>
      <MetaPixel />
      <OpenAiPixel />
      <GoogleAdsTag />
    </QueryClientProvider>
  );
}
