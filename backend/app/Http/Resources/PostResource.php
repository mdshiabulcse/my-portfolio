<?php

namespace App\Http\Resources;

use App\Models\Profile;
use App\Support\HtmlProcessor;
use Illuminate\Support\Str;

class PostResource extends PostSummaryResource
{
    public function toArray($request): array
    {
        $processed = HtmlProcessor::process($this->t('body'));
        $title = $this->t('title');
        $description = $this->t('excerpt') ?: Str::limit(trim(strip_tags($processed['html'])), 160);

        return [
            ...parent::toArray($request),
            'body_html' => $processed['html'],
            'toc' => $processed['toc'],
            'seo' => ['title' => $title, 'description' => $description],
            'author' => ['name' => Profile::query()->value('name')],
            'related' => PostSummaryResource::collection($this->resource->getRelation('related')),
        ];
    }
}
