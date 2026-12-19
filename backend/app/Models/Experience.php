<?php

namespace App\Models;

use App\Models\Concerns\HasTranslations;
use App\Models\Concerns\RevalidatesFrontend;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Experience extends Model
{
    use HasFactory, HasTranslations, RevalidatesFrontend;

    protected $guarded = [];

    protected array $translatable = ['role', 'description'];

    protected array $localeKeys = ['role'];

    protected function casts(): array
    {
        return ['role' => 'array', 'description' => 'array'];
    }

    public function revalidationTags(?string $slug = null): array
    {
        return ['profile'];
    }
}
