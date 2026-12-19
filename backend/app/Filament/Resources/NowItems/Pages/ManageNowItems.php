<?php

namespace App\Filament\Resources\NowItems\Pages;

use App\Filament\Resources\NowItems\NowItemResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ManageRecords;

class ManageNowItems extends ManageRecords
{
    protected static string $resource = NowItemResource::class;

    protected function getHeaderActions(): array
    {
        return [
            CreateAction::make(),
        ];
    }
}
