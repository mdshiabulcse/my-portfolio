<?php

namespace App\Models\Concerns;

use App\Support\Locales;

/**
 * Translatable attributes are JSON columns (array cast) keyed by locale: {"en": "...", "bn": "..."}.
 *
 * Models declare:
 *   protected array $translatable = ['title', 'excerpt'];   // informational
 *   protected array $localeKeys = ['title'];                 // fields that define "has a real translation"
 */
trait HasTranslations
{
    /** Localized value for an attribute, falling back to the default locale. */
    public function translate(string $attribute, ?string $locale = null): ?string
    {
        return Locales::pick($this->getAttribute($attribute), $locale);
    }

    /** Locales having a real translation of all key fields (en first). */
    public function availableLocales(): array
    {
        $keys = $this->localeKeys ?? [array_key_first(array_flip($this->translatable ?? []))];

        return array_values(array_filter(Locales::codes(), function (string $locale) use ($keys) {
            foreach ($keys as $key) {
                if (! Locales::has($this->getAttribute($key), $locale)) {
                    return false;
                }
            }

            return true;
        }));
    }

    public function isFallback(?string $locale = null): bool
    {
        return ! in_array($locale ?? Locales::current(), $this->availableLocales(), true);
    }
}
