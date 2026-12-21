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
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Support\Facades\Storage;

class Project extends Model
{
    use HasFactory, HasSeo, HasSlug, HasTranslations, Publishable, RevalidatesFrontend;

    public const STATUSES = ['growing' => 'Growing', 'harvested' => 'Harvested'];

    public const SCENES = ['land' => 'Land', 'paddy' => 'Paddy field', 'river' => 'River', 'pond' => 'Pond', 'village' => 'Village'];

    protected $guarded = [];

    protected array $translatable = ['title', 'summary', 'role', 'steps', 'metrics', 'body', 'seo_title', 'seo_description'];

    protected array $localeKeys = ['title'];

    protected function casts(): array
    {
        return [
            'title' => 'array', 'summary' => 'array', 'role' => 'array', 'body' => 'array',
            'tags' => 'array', 'steps' => 'array', 'metrics' => 'array', 'gallery' => 'array',
            'featured' => 'boolean', 'is_published' => 'boolean', 'published_at' => 'datetime',
            'year' => 'integer',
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

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function relatedPosts(): BelongsToMany
    {
        return $this->belongsToMany(Post::class, 'post_project');
    }

    public function coverUrl(): ?string
    {
        return $this->cover ? Storage::disk('public')->url($this->cover) : null;
    }

    public function revalidationTags(?string $slug = null): array
    {
        return ['projects', 'project:'.($slug ?? $this->slug), 'sitemap', 'profile', 'categories'];
    }
}
