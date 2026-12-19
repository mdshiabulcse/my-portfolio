<?php

namespace App\Filament\Resources\Projects;

use App\Filament\Resources\Projects\Pages\CreateProject;
use App\Filament\Resources\Projects\Pages\EditProject;
use App\Filament\Resources\Projects\Pages\ListProjects;
use App\Filament\Support\LocaleTabs;
use App\Models\Project;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TagsInput;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use UnitEnum;

class ProjectResource extends Resource
{
    protected static ?string $model = Project::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedRectangleStack;

    protected static string|UnitEnum|null $navigationGroup = 'Content';

    protected static ?int $navigationSort = 1;

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            Section::make('Basics')->schema([
                LocaleTabs::text('title', 'Title'),
                LocaleTabs::textarea('summary', 'Summary', rows: 3),
                LocaleTabs::text('role', 'Your role', required: false),
                TextInput::make('slug')->helperText('Leave empty to generate from the English title.')
                    ->unique(ignoreRecord: true)->maxLength(255),
                Select::make('status')->options(Project::STATUSES)->default('growing')->required(),
                Select::make('category_id')->label('Category')
                    ->relationship('category', 'slug', fn (Builder $query) => $query->where('type', 'project'))
                    ->getOptionLabelFromRecordUsing(fn ($record) => $record->translate('name'))
                    ->searchable()->preload(),
                Select::make('scene')->options(Project::SCENES)->default('land')->required()
                    ->helperText('Illustration used on the site.'),
                TextInput::make('year')->numeric()->minValue(1990)->maxValue(2100),
                TextInput::make('live_url')->label('Live URL')->url()->maxLength(255),
                TagsInput::make('tags'),
                Toggle::make('featured'),
                Toggle::make('is_published')->label('Published')->default(true),
                DateTimePicker::make('published_at')->helperText('Empty = now when published. A future date schedules it.'),
            ])->columns(2),
            Section::make('Case study')->schema([
                LocaleTabs::textarea('steps.problem', 'Problem'),
                LocaleTabs::textarea('steps.approach', 'Approach'),
                LocaleTabs::textarea('steps.result', 'Result'),
                Repeater::make('metrics')->schema([
                    TextInput::make('value')->required()->maxLength(20),
                    LocaleTabs::text('label', 'Label'),
                ])->defaultItems(0)->collapsible()->columnSpanFull(),
            ])->collapsible(),
            Section::make('Content and media')->schema([
                LocaleTabs::rich('body', 'Body (optional)'),
                FileUpload::make('cover')->image()->disk('public')->directory('projects')->imageEditor(),
                FileUpload::make('gallery')->image()->multiple()->reorderable()->disk('public')->directory('projects/gallery'),
                Select::make('relatedPosts')->label('Related posts')->multiple()
                    ->relationship('relatedPosts', 'slug')
                    ->getOptionLabelFromRecordUsing(fn ($record) => $record->translate('title'))
                    ->preload(),
            ])->collapsible(),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->modifyQueryUsing(fn (Builder $query) => $query->with('category'))
            ->columns([
                ImageColumn::make('cover')->disk('public')->square(),
                TextColumn::make('title.en')->label('Title')
                    ->searchable(query: fn (Builder $query, string $search) => $query->where('title->en', 'like', "%{$search}%")),
                TextColumn::make('status')->badge()->color(fn (string $state) => $state === 'growing' ? 'warning' : 'success'),
                TextColumn::make('category')->state(fn (Project $r) => $r->category?->translate('name')),
                TextColumn::make('scene')->badge()->toggleable(isToggledHiddenByDefault: true),
                IconColumn::make('featured')->boolean(),
                IconColumn::make('is_published')->label('Published')->boolean(),
                TextColumn::make('published_at')->dateTime()->sortable()->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                SelectFilter::make('status')->options(Project::STATUSES),
                SelectFilter::make('scene')->options(Project::SCENES),
                TernaryFilter::make('featured'),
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
            'index' => ListProjects::route('/'),
            'create' => CreateProject::route('/create'),
            'edit' => EditProject::route('/{record}/edit'),
        ];
    }
}
