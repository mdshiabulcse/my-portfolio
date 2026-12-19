<?php

namespace App\Models;

use App\Models\Concerns\HasTranslations;
use App\Models\Concerns\RevalidatesFrontend;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class Profile extends Model
{
    use HasFactory, HasTranslations, RevalidatesFrontend;

    protected $guarded = [];

    protected array $translatable = ['headline', 'tagline', 'tagline_secondary', 'intro', 'summary', 'story'];

    protected array $localeKeys = ['tagline'];

    protected function casts(): array
    {
        return [
            'headline' => 'array', 'tagline' => 'array', 'tagline_secondary' => 'array', 'intro' => 'array',
            'summary' => 'array', 'story' => 'array', 'socials' => 'array', 'stats' => 'array',
            'facts' => 'array', 'available_for_work' => 'boolean', 'years_experience' => 'integer',
        ];
    }

    /** The singleton profile (created empty on first access). */
    public static function current(): self
    {
        return static::query()->first() ?? static::query()->create(['name' => 'Your Name']);
    }

    public function avatarUrl(): ?string
    {
        return $this->avatar ? Storage::disk('public')->url($this->avatar) : null;
    }

    public function cvUrl(): ?string
    {
        return $this->cv_path ? Storage::disk('public')->url($this->cv_path) : null;
    }

    public function revalidationTags(?string $slug = null): array
    {
        return ['profile'];
    }
}
