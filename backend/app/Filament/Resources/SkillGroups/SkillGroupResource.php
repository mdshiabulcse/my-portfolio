<?php

namespace App\Filament\Resources\SkillGroups;

use App\Filament\Resources\SkillGroups\Pages\ManageSkillGroups;
use App\Filament\Support\LocaleTabs;
use App\Models\SkillGroup;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\TagsInput;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use UnitEnum;

class SkillGroupResource extends Resource
{
    protected static ?string $model = SkillGroup::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedWrenchScrewdriver;

    protected static string|UnitEnum|null $navigationGroup = 'Profile';

    protected static ?int $navigationSort = 3;

    protected static ?string $modelLabel = 'skill group';

    protected static ?string $pluralModelLabel = 'Skills';

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            LocaleTabs::text('name', 'Group name'),
            TagsInput::make('items')->label('Skills')->required()->columnSpanFull(),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('name.en')->label('Group'),
                TextColumn::make('items')->badge()->separator(',')->limitList(6),
            ])
            ->filters([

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
            'index' => ManageSkillGroups::route('/'),
        ];
    }
}
