<?php

namespace App\Models;

use App\Models\Concerns\HasTranslations;
use App\Models\Concerns\RevalidatesFrontend;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class NowItem extends Model
{
    use HasFactory, HasTranslations, RevalidatesFrontend;

    protected $guarded = [];

    protected array $translatable = ['text'];

    protected array $localeKeys = ['text'];

    protected function casts(): array
    {
        return ['text' => 'array'];
    }

    public function revalidationTags(?string $slug = null): array
    {
        return ['now'];
    }
}
