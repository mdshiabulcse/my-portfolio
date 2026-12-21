<?php

namespace App\Filament\Resources\PageSeos;

use App\Filament\Resources\PageSeos\Pages\EditPageSeo;
use App\Filament\Resources\PageSeos\Pages\ListPageSeos;
use App\Filament\Support\SeoFields;
use App\Models\PageSeo;
use BackedEnum;
use Filament\Actions\EditAction;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Model;
use UnitEnum;

class PageSeoResource extends Resource
{
    protected static ?string $model = PageSeo::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedMagnifyingGlass;

    protected static string|UnitEnum|null $navigationGroup = 'Website';

    protected static ?int $navigationSort = 3;

    protected static ?string $modelLabel = 'page SEO';

    protected static ?string $pluralModelLabel = 'Page SEO';

    protected static ?string $navigationLabel = 'Page SEO';

    public static function canCreate(): bool
    {
        return false;
    }

    public static function canDelete(Model $record): bool
    {
        return false;
    }

    public static function canDeleteAny(): bool
    {
        return false;
    }

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            Section::make(fn (?PageSeo $record) => ($record?->label() ?? 'Page').' page')
                ->description('Leave a field empty to use the automatic text of the website. Titles are about 60 characters in Google; descriptions about 120-160.')
                ->schema(SeoFields::fields('title', 'description', 'image', 'noindex')),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('page')->label('Page')->formatStateUsing(fn (string $state) => PageSeo::PAGES[$state] ?? $state),
                TextColumn::make('title.en')->label('Title (EN)')->placeholder('automatic')->limit(50),
                TextColumn::make('description.en')->label('Description (EN)')->placeholder('automatic')->limit(60),
                IconColumn::make('noindex')->label('Hidden from search')->boolean()
                    ->trueIcon(Heroicon::OutlinedEyeSlash)->falseIcon(Heroicon::OutlinedMinus)
                    ->trueColor('danger')->falseColor('gray'),
            ])
            ->defaultSort('id')
            ->paginated(false)
            ->recordActions([EditAction::make()]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ListPageSeos::route('/'),
            'edit' => EditPageSeo::route('/{record}/edit'),
        ];
    }
}
