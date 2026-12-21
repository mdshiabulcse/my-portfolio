<?php

namespace App\Http\Resources;

use App\Support\HtmlProcessor;

class PostSummaryResource extends BaseResource
{
    public function toArray($request): array
    {
        return [
            'slug' => $this->slug,
            'title' => $this->t('title'),
            'excerpt' => $this->t('excerpt') ?? '',
            'category' => $this->category(),
            'published_at' => $this->iso($this->published_at),
            'reading_minutes' => HtmlProcessor::readingMinutes($this->t('body')),
            'scene' => $this->scene,
            'cover_url' => $this->coverUrl(),
            'featured' => (bool) $this->featured,
            'noindex' => (bool) $this->seo_noindex,
            ...$this->localeMeta(),
            'updated_at' => $this->iso($this->updated_at),
        ];
    }
}
