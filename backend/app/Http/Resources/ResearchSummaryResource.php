<?php

namespace App\Http\Resources;

class ResearchSummaryResource extends BaseResource
{
    public function toArray($request): array
    {
        return [
            'slug' => $this->slug,
            'title' => $this->t('title'),
            'summary' => $this->t('summary') ?? '',
            'status' => $this->status,
            'progress' => (int) $this->progress,
            'tags' => array_values($this->tags ?? []),
            'published_at' => $this->iso($this->published_at),
            ...$this->localeMeta(),
            'updated_at' => $this->iso($this->updated_at),
        ];
    }
}
