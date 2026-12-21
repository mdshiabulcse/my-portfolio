<?php

namespace App\Models;

use App\Models\Concerns\HasTranslations;
use App\Models\Concerns\RevalidatesFrontend;
use App\Support\Locales;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

/** Admin-managed SEO for a static page (home, about, ...). One row per page. */
class PageSeo extends Model
{
    use HasTranslations, RevalidatesFrontend;

    public const PAGES = [
        'home' => 'Home',
        'about' => 'About',
        'projects' => 'Projects',
        'blog' => 'Blog',
        'research' => 'Research',
        'now' => 'Now',
        'contact' => 'Contact',
    ];

    protected $guarded = [];

    protected array $translatable = ['title', 'description'];

    protected function casts(): array
    {
        return ['title' => 'array', 'description' => 'array', 'noindex' => 'boolean'];
    }

    public function label(): string
    {
        return self::PAGES[$this->page] ?? ucfirst($this->page);
    }

    /** Exact-locale value (no fallback), or null. */
    public function exact(string $attribute, string $locale): ?string
    {
        return Locales::has($this->getAttribute($attribute), $locale) ? trim($this->getAttribute($attribute)[$locale]) : null;
    }

    /** API shape for a locale, or null when nothing is filled in. */
    public function toLocaleArray(string $locale): ?array
    {
        $title = $this->exact('title', $locale);
        $description = $this->exact('description', $locale);
        if ($title === null && $description === null && ! $this->image && ! $this->noindex) {
            return null;
        }

        return [
            'title' => $title,
            'description' => $description,
            'image_url' => $this->image ? Storage::disk('public')->url($this->image) : null,
            'noindex' => (bool) $this->noindex,
        ];
    }

    public function revalidationTags(?string $slug = null): array
    {
        return ['seo'];
    }
}
