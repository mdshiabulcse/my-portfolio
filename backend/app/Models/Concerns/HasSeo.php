<?php

namespace App\Models\Concerns;

use App\Support\Locales;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/** Per-content SEO columns: seo_title / seo_description (translatable), seo_image, seo_noindex. */
trait HasSeo
{
    public function initializeHasSeo(): void
    {
        $this->mergeCasts(['seo_title' => 'array', 'seo_description' => 'array', 'seo_noindex' => 'boolean']);
    }

    /**
     * The `seo` object of a detail endpoint. $title / $fallbackDescription are the content's own values for the locale.
     *
     * @return array{title:string,description:string,image_url:?string,noindex:bool}
     */
    public function seoArray(?string $title, ?string $fallbackDescription, ?string $locale = null): array
    {
        $locale ??= Locales::current();
        $own = fn (string $attr) => Locales::has($this->getAttribute($attr), $locale) ? trim($this->getAttribute($attr)[$locale]) : null;
        $description = $own('seo_description') ?? trim((string) $fallbackDescription);

        return [
            'title' => $own('seo_title') ?? (string) $title,
            'description' => Str::limit($description, 170, '…'),
            'image_url' => $this->seo_image ? Storage::disk('public')->url($this->seo_image) : null,
            'noindex' => (bool) $this->seo_noindex,
        ];
    }
}
