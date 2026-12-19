<?php

namespace App\Http\Resources;

use App\Support\Locales;
use Illuminate\Http\Resources\Json\JsonResource;

abstract class BaseResource extends JsonResource
{
    protected function localeMeta(): array
    {
        return [
            'locales' => $this->resource->availableLocales(),
            'is_fallback' => $this->resource->isFallback(),
        ];
    }

    protected function t(string $attribute): ?string
    {
        return $this->resource->translate($attribute);
    }

    protected function iso($date): ?string
    {
        return $date?->copy()->utc()->toIso8601ZuluString();
    }

    protected function category(): ?array
    {
        $category = $this->resource->category;

        return $category ? ['slug' => $category->slug, 'name' => Locales::pick($category->name)] : null;
    }
}
