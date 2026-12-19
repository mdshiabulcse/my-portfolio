<?php

namespace App\Models\Concerns;

use App\Jobs\RevalidateFrontend;

/** Dispatches a frontend cache revalidation after create/update/delete. Models implement revalidationTags(). */
trait RevalidatesFrontend
{
    public static function bootRevalidatesFrontend(): void
    {
        static::saved(function ($model) {
            $tags = $model->revalidationTags();
            // Slug changed: also purge the old slug's tag.
            if ($model->wasChanged('slug') && ($old = $model->getOriginal('slug'))) {
                $tags = array_merge($tags, $model->revalidationTags($old));
            }
            RevalidateFrontend::dispatch($tags);
        });

        static::deleted(fn ($model) => RevalidateFrontend::dispatch($model->revalidationTags()));
    }

    /** @return list<string> */
    abstract public function revalidationTags(?string $slug = null): array;
}
