<?php

namespace App\Models;

use App\Models\Concerns\HasTranslations;
use App\Models\Concerns\RevalidatesFrontend;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Testimonial extends Model
{
    use HasFactory, HasTranslations, RevalidatesFrontend;

    protected $guarded = [];

    protected array $translatable = ['quote'];

    protected array $localeKeys = ['quote'];

    protected function casts(): array
    {
        return ['quote' => 'array'];
    }

    public function revalidationTags(?string $slug = null): array
    {
        return ['profile'];
    }
}
