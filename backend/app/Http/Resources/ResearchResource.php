<?php

namespace App\Http\Resources;

use App\Support\HtmlProcessor;
use Illuminate\Support\Str;

class ResearchResource extends ResearchSummaryResource
{
    public function toArray($request): array
    {
        $processed = HtmlProcessor::process($this->t('body'));

        return [
            ...parent::toArray($request),
            'body_html' => $processed['html'],
            'toc' => $processed['toc'],
            'seo' => $this->resource->seoArray(
                $this->t('title'),
                $this->t('summary') ?: Str::limit(trim(strip_tags($processed['html'])), 160),
            ),
        ];
    }
}
