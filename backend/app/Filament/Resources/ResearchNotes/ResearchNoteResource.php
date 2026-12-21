<?php

namespace App\Filament\Resources\ResearchNotes;

use App\Filament\Resources\ResearchNotes\Pages\CreateResearchNote;
use App\Filament\Resources\ResearchNotes\Pages\EditResearchNote;
use App\Filament\Resources\ResearchNotes\Pages\ListResearchNotes;
use App\Filament\Support\LocaleTabs;
use App\Filament\Support\SeoFields;
use App\Models\ResearchNote;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TagsInput;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use UnitEnum;

class ResearchNoteResource extends Resource
{
    protected static ?string $model = ResearchNote::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedBeaker;

    protected static string|UnitEnum|null $navigationGroup = 'Content';

    protected static ?int $navigationSort = 3;

    protected static ?string $pluralModelLabel = 'Research notes';

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            Section::make('Basics')->schema([
                LocaleTabs::text('title', 'Title'),
                LocaleTabs::textarea('summary', 'Summary', rows: 3),
                TextInput::make('slug')->helperText('Leave empty to generate from the English title.')
                    ->unique(ignoreRecord: true)->maxLength(255),
                Select::make('status')->options(ResearchNote::STATUSES)->default('seed')->required(),
                TextInput::make('progress')->numeric()->minValue(0)->maxValue(100)->default(0)->suffix('%'),
                TagsInput::make('tags'),
                Toggle::make('is_published')->label('Published')->default(true),
                DateTimePicker::make('published_at')->helperText('Empty = now when published. A future date schedules it.'),
            ])->columns(2),
            Section::make('Body')->schema([
                LocaleTabs::rich('body', 'Body'),
            ]),
            SeoFields::section(),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('title.en')->label('Title')
                    ->searchable(query: fn (Builder $query, string $search) => $query->where('title->en', 'like', "%{$search}%")),
                TextColumn::make('status')->badge(),
                TextColumn::make('progress')->suffix('%'),
                IconColumn::make('is_published')->label('Published')->boolean(),
                TextColumn::make('published_at')->dateTime()->sortable(),
            ])
            ->filters([
                SelectFilter::make('status')->options(ResearchNote::STATUSES),
                TernaryFilter::make('is_published')->label('Published'),
            ])
            ->reorderable('sort_order')
            ->defaultSort('sort_order')
            ->recordActions([EditAction::make(), DeleteAction::make()])
            ->toolbarActions([BulkActionGroup::make([DeleteBulkAction::make()])]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ListResearchNotes::route('/'),
            'create' => CreateResearchNote::route('/create'),
            'edit' => EditResearchNote::route('/{record}/edit'),
        ];
    }
}
