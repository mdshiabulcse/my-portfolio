<?php

namespace App\Models;

use App\Models\Concerns\HasTranslations;
use App\Models\Concerns\RevalidatesFrontend;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TimelineEntry extends Model
{
    use HasFactory, HasTranslations, RevalidatesFrontend;

    protected $guarded = [];

    protected array $translatable = ['title', 'description'];

    protected array $localeKeys = ['title'];

    protected function casts(): array
    {
        return ['title' => 'array', 'description' => 'array', 'date' => 'date'];
    }

    public function revalidationTags(?string $slug = null): array
    {
        return ['now'];
    }
}
