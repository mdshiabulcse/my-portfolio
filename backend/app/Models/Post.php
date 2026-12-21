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

class Post extends Model
{
    use HasFactory, HasSeo, HasSlug, HasTranslations, Publishable, RevalidatesFrontend;

    public const SCENES = Project::SCENES;

    protected $guarded = [];

    protected array $translatable = ['title', 'excerpt', 'body', 'seo_title', 'seo_description'];

    protected array $localeKeys = ['title'];

    protected function casts(): array
    {
        return [
            'title' => 'array', 'excerpt' => 'array', 'body' => 'array',
            'featured' => 'boolean', 'published_at' => 'datetime',
        ];
    }

    protected function publishedConstraint(Builder $query): void
    {
        $query->where($query->qualifyColumn('status'), 'published');
    }

    public function isPublishedFlag(): bool
    {
        return $this->status === 'published';
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function projects(): BelongsToMany
    {
        return $this->belongsToMany(Project::class, 'post_project');
    }

    public function coverUrl(): ?string
    {
        return $this->cover ? Storage::disk('public')->url($this->cover) : null;
    }

    public function revalidationTags(?string $slug = null): array
    {
        return ['posts', 'post:'.($slug ?? $this->slug), 'sitemap', 'profile', 'categories', 'projects'];
    }
}
