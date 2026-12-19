<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SetApiLocale
{
    public function handle(Request $request, Closure $next): Response
    {
        $supported = array_keys(config('portfolio.locales'));
        $locale = $request->query('locale', $request->header('X-Locale'));
        $locale = is_string($locale) ? strtolower(trim($locale)) : null;

        if (! $locale || ! in_array($locale, $supported, true)) {
            $locale = config('portfolio.default_locale');
        }

        app()->setLocale($locale);

        // Surface N+1 queries in the public API during development and tests; never break production.
        Model::preventLazyLoading(! app()->isProduction());

        return $next($request);
    }
}
