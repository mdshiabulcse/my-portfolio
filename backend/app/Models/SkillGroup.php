<?php

namespace App\Models;

use App\Models\Concerns\HasTranslations;
use App\Models\Concerns\RevalidatesFrontend;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SkillGroup extends Model
{
    use HasFactory, HasTranslations, RevalidatesFrontend;

    protected $guarded = [];

    protected $table = 'skill_groups';

    protected array $translatable = ['name'];

    protected array $localeKeys = ['name'];

    protected function casts(): array
    {
        return ['name' => 'array', 'items' => 'array'];
    }

    public function revalidationTags(?string $slug = null): array
    {
        return ['profile'];
    }
}
