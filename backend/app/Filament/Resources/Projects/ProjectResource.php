<?php

namespace App\Filament\Resources\Projects;

use App\Filament\Resources\Projects\Pages\CreateProject;
use App\Filament\Resources\Projects\Pages\EditProject;
use App\Filament\Resources\Projects\Pages\ListProjects;
use App\Filament\Support\LocaleTabs;
use App\Filament\Support\SeoFields;
use App\Models\Project;
use BackedEnum;
use Filament\Actions\BulkAction;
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
use Filament\Notifications\Notification;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\ToggleColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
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
                Toggle::make('is_published')->label('Enabled (visible on the website)')->default(true)
                    ->helperText('Turn off to hide this project everywhere on the site without deleting it.'),
                DateTimePicker::make('published_at')->helperText('Optional. Used for ordering and the sitemap date.'),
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
                FileUpload::make('cover')->label('Cover / website preview')
                    ->image()->disk('public')->directory('projects')
                    ->acceptedFileTypes(['image/jpeg', 'image/png', 'image/webp'])->maxSize(5120)
                    ->imageResizeMode('cover')->imageResizeTargetWidth('1280')->imageResizeTargetHeight('800')->imageResizeUpscale(false)
                    ->imageEditor()->imageEditorAspectRatioOptions(['16:10'])
                    ->helperText('A screenshot of the live site works best (JPG, PNG or WebP, up to 5 MB). It is cropped to 16:10 and resized automatically. Leave empty to show the village illustration.'),
                FileUpload::make('gallery')->label('Gallery')
                    ->image()->multiple()->reorderable()->maxFiles(8)->disk('public')->directory('projects/gallery')
                    ->acceptedFileTypes(['image/jpeg', 'image/png', 'image/webp'])->maxSize(5120)
                    ->imageResizeMode('contain')->imageResizeTargetWidth('1600')->imageResizeTargetHeight('1600')->imageResizeUpscale(false)
                    ->helperText('Up to 8 images, resized to fit 1600 px.'),
                Select::make('relatedPosts')->label('Related posts')->multiple()
                    ->relationship('relatedPosts', 'slug')
                    ->getOptionLabelFromRecordUsing(fn ($record) => $record->translate('title'))
                    ->preload(),
            ])->collapsible(),
            SeoFields::section(),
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
                ToggleColumn::make('featured')->label('Featured'),
                ToggleColumn::make('is_published')->label('Enabled'),
                TextColumn::make('published_at')->dateTime()->sortable()->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                SelectFilter::make('status')->options(Project::STATUSES),
                SelectFilter::make('scene')->options(Project::SCENES),
                TernaryFilter::make('featured'),
                TernaryFilter::make('is_published')->label('Visibility')
                    ->trueLabel('Enabled')->falseLabel('Disabled')->placeholder('All'),
            ])
            ->reorderable('sort_order')
            ->defaultSort('sort_order')
            ->recordClasses(fn (Project $record) => $record->is_published ? null : 'opacity-60')
            ->emptyStateHeading('No projects yet')
            ->emptyStateDescription('Add your first project. Disabled projects stay here but are hidden on the website.')
            ->recordActions([EditAction::make(), DeleteAction::make()])
            ->toolbarActions([BulkActionGroup::make([
                BulkAction::make('enable')->label('Enable selected')->icon(Heroicon::OutlinedEye)->color('success')
                    ->action(fn (Collection $records) => static::setEnabled($records, true))
                    ->deselectRecordsAfterCompletion(),
                BulkAction::make('disable')->label('Disable selected')->icon(Heroicon::OutlinedEyeSlash)->color('gray')
                    ->requiresConfirmation()
                    ->modalDescription('The selected projects will be hidden on the website until you enable them again.')
                    ->action(fn (Collection $records) => static::setEnabled($records, false))
                    ->deselectRecordsAfterCompletion(),
                DeleteBulkAction::make(),
            ])]);
    }

    /** @param  Collection<int, Project>  $records */
    public static function setEnabled(Collection $records, bool $enabled): void
    {
        // One save per record so the revalidation observer refreshes each public page.
        $records->each(fn (Project $project) => $project->update(['is_published' => $enabled]));

        Notification::make()
            ->title($enabled ? 'Projects enabled' : 'Projects disabled')
            ->body($records->count().($enabled ? ' now visible on the website.' : ' now hidden from the website.'))
            ->success()->send();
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
