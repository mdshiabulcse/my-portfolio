<?php

namespace App\Models;

use App\Models\Concerns\HasSeo;
use App\Models\Concerns\HasSlug;
use App\Models\Concerns\HasTranslations;
use App\Models\Concerns\Publishable;
use App\Models\Concerns\RevalidatesFrontend;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ResearchNote extends Model
{
    use HasFactory, HasSeo, HasSlug, HasTranslations, Publishable, RevalidatesFrontend;

    public const STATUSES = ['casting' => 'Casting', 'caught' => 'Caught', 'seed' => 'Seed'];

    protected $table = 'research_notes';

    protected $guarded = [];

    protected array $translatable = ['title', 'summary', 'body', 'seo_title', 'seo_description'];

    protected array $localeKeys = ['title'];

    protected function casts(): array
    {
        return [
            'title' => 'array', 'summary' => 'array', 'body' => 'array', 'tags' => 'array',
            'is_published' => 'boolean', 'published_at' => 'datetime', 'progress' => 'integer',
        ];
    }

    protected function publishedConstraint(Builder $query): void
    {
        $query->where($query->qualifyColumn('is_published'), true);
    }

    public function isPublishedFlag(): bool
    {
        return (bool) $this->is_published;
    }

    public function revalidationTags(?string $slug = null): array
    {
        return ['research', 'research:'.($slug ?? $this->slug), 'sitemap', 'profile'];
    }
}
