<?php

namespace App\Models\Concerns;

use Illuminate\Support\Str;

/** Generates a unique slug from the English title when none is given. */
trait HasSlug
{
    public static function bootHasSlug(): void
    {
        static::saving(function ($model) {
            if (blank($model->slug)) {
                $title = $model->title;
                $source = is_array($title) ? ($title['en'] ?? reset($title) ?: '') : (string) $title;
                $base = Str::slug($source) ?: Str::lower(Str::random(8));
                $model->slug = $model->uniqueSlug($base);
            }
        });
    }

    protected function uniqueSlug(string $base): string
    {
        $slug = $base;
        $i = 2;
        while (static::query()->where('slug', $slug)->when($this->exists, fn ($q) => $q->whereKeyNot($this->getKey()))->exists()) {
            $slug = $base.'-'.$i++;
        }

        return $slug;
    }
}
