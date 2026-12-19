<?php

namespace App\Models\Concerns;

use Illuminate\Database\Eloquent\Builder;

/**
 * "Published" = visible flag AND published_at <= now.
 * Models define publishedConstraint(Builder) for their own flag (status column or is_published boolean).
 */
trait Publishable
{
    public static function bootPublishable(): void
    {
        static::saving(function ($model) {
            if ($model->isPublishedFlag() && $model->published_at === null) {
                $model->published_at = now();
            }
        });
    }

    public function scopePublished(Builder $query): void
    {
        $this->publishedConstraint($query);
        $query->whereNotNull($query->qualifyColumn('published_at'))
            ->where($query->qualifyColumn('published_at'), '<=', now());
    }

    abstract protected function publishedConstraint(Builder $query): void;

    abstract public function isPublishedFlag(): bool;
}
