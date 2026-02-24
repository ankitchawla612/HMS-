
import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default createMiddleware(routing);

export const config = {
    // Match all pathnames except for
    // - … if they contain a dot (e.g. `favicon.ico`)
    // - /api (API routes)
    // - /_next (Next.js internals)
    // - /static (Inside /public)
    // - /_vercel (Vercel internals)
    matcher: ['/((?!api|_next|static|_vercel|[\\w-]+\\.\\w+).*)']
};
