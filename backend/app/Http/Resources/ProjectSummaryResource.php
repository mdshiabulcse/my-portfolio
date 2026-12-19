<?php

namespace App\Http\Resources;

class ProjectSummaryResource extends BaseResource
{
    public function toArray($request): array
    {
        return [
            'slug' => $this->slug,
            'title' => $this->t('title'),
            'summary' => $this->t('summary') ?? '',
            'status' => $this->status,
            'category' => $this->category(),
            'tags' => array_values($this->tags ?? []),
            'scene' => $this->scene,
            'cover_url' => $this->coverUrl(),
            'year' => $this->year,
            'featured' => (bool) $this->featured,
            ...$this->localeMeta(),
            'updated_at' => $this->iso($this->updated_at),
        ];
    }
}
