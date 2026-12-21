<?php

namespace App\Filament\Resources\Projects\Pages;

use App\Filament\Resources\Projects\ProjectResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ListRecords;
use Filament\Schemas\Components\Tabs\Tab;
use Illuminate\Database\Eloquent\Builder;

class ListProjects extends ListRecords
{
    protected static string $resource = ProjectResource::class;

    protected function getHeaderActions(): array
    {
        return [CreateAction::make()];
    }

    /** @return array<string, Tab> */
    public function getTabs(): array
    {
        return [
            'all' => Tab::make('All'),
            'enabled' => Tab::make('Enabled')->modifyQueryUsing(fn (Builder $query) => $query->where('is_published', true)),
            'disabled' => Tab::make('Disabled')->modifyQueryUsing(fn (Builder $query) => $query->where('is_published', false)),
        ];
    }
}
