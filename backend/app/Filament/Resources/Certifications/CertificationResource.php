<?php

namespace App\Filament\Resources\Certifications;

use App\Filament\Resources\Certifications\Pages\ManageCertifications;
use App\Filament\Support\LocaleTabs;
use App\Models\Certification;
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

class CertificationResource extends Resource
{
    protected static ?string $model = Certification::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedCheckBadge;

    protected static string|UnitEnum|null $navigationGroup = 'Profile';

    protected static ?int $navigationSort = 5;

    protected static ?string $modelLabel = 'certification';

    protected static ?string $pluralModelLabel = 'Certifications';

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            LocaleTabs::text('title', 'Title'),
            TextInput::make('issuer')->required()->maxLength(255),
            TextInput::make('period')->maxLength(100),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('title.en')->label('Title'),
                TextColumn::make('issuer'),
                TextColumn::make('period'),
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
            'index' => ManageCertifications::route('/'),
        ];
    }
}
