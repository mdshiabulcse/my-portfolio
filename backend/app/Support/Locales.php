<?php

namespace App\Support;

class Locales
{
    /** @return list<string> */
    public static function codes(): array
    {
        return array_keys(config('portfolio.locales'));
    }

    public static function default(): string
    {
        return config('portfolio.default_locale', 'en');
    }

    public static function current(): string
    {
        return app()->getLocale();
    }

    /**
     * Resolve a translatable value (array keyed by locale, or a plain string) for a locale, falling back to default.
     */
    public static function pick(mixed $value, ?string $locale = null): ?string
    {
        if ($value === null) {
            return null;
        }
        if (! is_array($value)) {
            return (string) $value;
        }
        $locale ??= self::current();
        foreach ([$locale, self::default()] as $code) {
            $v = $value[$code] ?? null;
            if (is_string($v) && trim($v) !== '') {
                return $v;
            }
        }

        return null;
    }

    /** Does the given translatable value have a real, non-empty translation for $locale? */
    public static function has(mixed $value, string $locale): bool
    {
        return is_array($value) && is_string($value[$locale] ?? null) && trim($value[$locale]) !== '';
    }

    /**
     * Resolve translatable keys inside a list of arrays (repeater items), e.g. stats[].label.
     *
     * @param  list<array<string,mixed>>|null  $items
     * @param  list<string>  $keys
     * @return list<array<string,mixed>>
     */
    public static function pickInItems(?array $items, array $keys, ?string $locale = null): array
    {
        return array_values(array_map(function ($item) use ($keys, $locale) {
            foreach ($keys as $key) {
                $item[$key] = self::pick($item[$key] ?? null, $locale) ?? '';
            }

            return $item;
        }, $items ?? []));
    }
}
