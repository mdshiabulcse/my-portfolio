<?php

namespace App\Filament\Resources\NowItems;

use App\Filament\Resources\NowItems\Pages\ManageNowItems;
use App\Filament\Support\LocaleTabs;
use App\Models\NowItem;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Select;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use UnitEnum;

class NowItemResource extends Resource
{
    protected static ?string $model = NowItem::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedBolt;

    protected static string|UnitEnum|null $navigationGroup = 'Content';

    protected static ?int $navigationSort = 5;

    protected static ?string $modelLabel = 'now item';

    protected static ?string $pluralModelLabel = 'Now items';

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            Select::make('type')->options(['building' => 'Building', 'learning' => 'Learning', 'reading' => 'Reading'])->required(),
            LocaleTabs::text('text', 'Text'),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('type')->badge(),
                TextColumn::make('text.en')->label('Text'),
            ])
            ->filters([
                SelectFilter::make('type')->options(['building' => 'Building', 'learning' => 'Learning', 'reading' => 'Reading']),
            ])
            ->reorderable('sort_order')
            ->defaultSort('sort_order')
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
            'index' => ManageNowItems::route('/'),
        ];
    }
}
