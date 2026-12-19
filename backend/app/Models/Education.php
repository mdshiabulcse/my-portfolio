<?php

namespace App\Models;

use App\Models\Concerns\HasTranslations;
use App\Models\Concerns\RevalidatesFrontend;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Education extends Model
{
    use HasFactory, HasTranslations, RevalidatesFrontend;

    protected $guarded = [];

    protected $table = 'education';

    protected array $translatable = ['degree'];

    protected array $localeKeys = ['degree'];

    protected function casts(): array
    {
        return ['degree' => 'array'];
    }

    public function revalidationTags(?string $slug = null): array
    {
        return ['profile'];
    }
}
