<?php

namespace App\Filament\Resources\TimelineEntries;

use App\Filament\Resources\TimelineEntries\Pages\ManageTimelineEntries;
use App\Filament\Support\LocaleTabs;
use App\Models\TimelineEntry;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\DatePicker;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use UnitEnum;

class TimelineEntryResource extends Resource
{
    protected static ?string $model = TimelineEntry::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedClock;

    protected static string|UnitEnum|null $navigationGroup = 'Content';

    protected static ?int $navigationSort = 6;

    protected static ?string $modelLabel = 'timeline entry';

    protected static ?string $pluralModelLabel = 'Timeline';

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            DatePicker::make('date')->required(),
            LocaleTabs::text('title', 'Title'),
            LocaleTabs::textarea('description', 'Description'),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('date')->date()->sortable(),
                TextColumn::make('title.en')->label('Title'),
            ])
            ->filters([

            ])
            ->defaultSort('date', 'desc')
            ->recordActions([
                EditAction::make(),
                DeleteAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ManageTimelineEntries::route('/'),
        ];
    }
}
