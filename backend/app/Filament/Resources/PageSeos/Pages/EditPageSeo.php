<?php

namespace App\Filament\Resources\PageSeos\Pages;

use App\Filament\Resources\PageSeos\PageSeoResource;
use Filament\Resources\Pages\EditRecord;

class EditPageSeo extends EditRecord
{
    protected static string $resource = PageSeoResource::class;

    /** Empty strings become "not set" so the API treats the page as unfilled. */
    protected function mutateFormDataBeforeSave(array $data): array
    {
        foreach (['title', 'description'] as $field) {
            $clean = array_filter(
                is_array($data[$field] ?? null) ? $data[$field] : [],
                fn ($v) => is_string($v) && trim($v) !== '',
            );
            $data[$field] = $clean === [] ? null : $clean;
        }

        return $data;
    }
}
