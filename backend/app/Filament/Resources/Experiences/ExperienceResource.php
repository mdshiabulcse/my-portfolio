<?php

namespace App\Filament\Resources\Experiences;

use App\Filament\Resources\Experiences\Pages\ManageExperiences;
use App\Filament\Support\LocaleTabs;
use App\Models\Experience;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\TextInput;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use UnitEnum;

class ExperienceResource extends Resource
{
    protected static ?string $model = Experience::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedBriefcase;

    protected static string|UnitEnum|null $navigationGroup = 'Profile';

    protected static ?int $navigationSort = 2;

    protected static ?string $modelLabel = 'experience';

    protected static ?string $pluralModelLabel = 'Experiences';

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            TextInput::make('company')->required()->maxLength(255),
            LocaleTabs::text('role', 'Role'),
            TextInput::make('location')->maxLength(255),
            TextInput::make('start')->label('Start (YYYY-MM)')->required()->regex('/^\d{4}-\d{2}$/')->placeholder('2021-08'),
            TextInput::make('end')->label('End (YYYY-MM, empty = present)')->regex('/^\d{4}-\d{2}$/')->placeholder('2024-01'),
            LocaleTabs::textarea('description', 'Description'),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('company')->searchable(),
                TextColumn::make('role.en')->label('Role'),
                TextColumn::make('start'),
                TextColumn::make('end')->placeholder('Present'),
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
            'index' => ManageExperiences::route('/'),
        ];
    }
}
