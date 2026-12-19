<?php

namespace App\Http\Resources;

use App\Support\Locales;

class CategoryResource extends BaseResource
{
    public function toArray($request): array
    {
        return [
            'slug' => $this->slug,
            'name' => Locales::pick($this->name),
            'count' => (int) ($this->posts_count ?? $this->projects_count ?? 0),
        ];
    }
}
