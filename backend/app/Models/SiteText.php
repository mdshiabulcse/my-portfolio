<?php

namespace App\Models;

use App\Models\Concerns\HasTranslations;
use App\Models\Concerns\RevalidatesFrontend;
use App\Support\Locales;
use Illuminate\Database\Eloquent\Model;

/**
 * One website interface string. `value` holds only admin overrides (locale => text);
 * `default_value` mirrors the frontend's own message files and is refreshed by `site-texts:import`.
 */
class SiteText extends Model
{
    use HasTranslations, RevalidatesFrontend;

    protected $guarded = [];

    protected array $translatable = ['value', 'default_value'];

    protected function casts(): array
    {
        return ['value' => 'array', 'default_value' => 'array', 'editable' => 'boolean'];
    }

    /** Non-empty overrides keyed by locale. @return array<string,string> */
    public function overrides(): array
    {
        return array_filter(
            is_array($this->value) ? $this->value : [],
            fn ($v, $k) => is_string($v) && trim($v) !== '' && in_array($k, Locales::codes(), true),
            ARRAY_FILTER_USE_BOTH,
        );
    }

    public function defaultFor(string $locale): ?string
    {
        $d = is_array($this->default_value) ? $this->default_value : [];

        return $d[$locale] ?? $d[Locales::default()] ?? null;
    }

    public function revalidationTags(?string $slug = null): array
    {
        return ['texts'];
    }
}
