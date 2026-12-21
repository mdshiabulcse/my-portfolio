<?php

namespace App\Filament\Resources\SiteTexts;

use App\Filament\Resources\SiteTexts\Pages\EditSiteText;
use App\Filament\Resources\SiteTexts\Pages\ListSiteTexts;
use App\Models\SiteText;
use App\Support\IcuPlaceholders;
use BackedEnum;
use Closure;
use Filament\Actions\BulkAction;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Notifications\Notification;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Tabs;
use Filament\Schemas\Components\Tabs\Tab;
use Filament\Schemas\Components\Text;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\Filter;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Grouping\Group;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Collection;
use UnitEnum;

class SiteTextResource extends Resource
{
    protected static ?string $model = SiteText::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedLanguage;

    protected static string|UnitEnum|null $navigationGroup = 'Website';

    protected static ?int $navigationSort = 2;

    protected static ?string $modelLabel = 'website text';

    protected static ?string $pluralModelLabel = 'Website texts';

    protected static ?string $navigationLabel = 'Website texts';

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
        $tabs = [];
        foreach (config('portfolio.locales') as $code => $native) {
            $tabs[] = Tab::make($native)->schema([
                Textarea::make("value.{$code}")
                    ->label("Override ({$native})")
                    ->rows(3)
                    ->maxLength(2000)
                    ->placeholder(fn (?SiteText $record) => $record?->defaultFor($code))
                    ->helperText(fn (?SiteText $record) => 'Default: '.($record?->default_value[$code] ?? $record?->defaultFor($code) ?? '-').' - leave empty to use the default.')
                    ->disabled(fn (?SiteText $record) => $record && ! $record->editable)
                    ->rule(fn (?SiteText $record) => static::placeholderRule($record, $code)),
            ]);
        }

        return $schema->components([
            Section::make()->schema([
                TextInput::make('key')->disabled()->dehydrated(false),
                TextInput::make('group')->disabled()->dehydrated(false),
                Text::make('This text uses plural/select (ICU) syntax and cannot be edited here. Change it in the frontend message files.')
                    ->color('warning')
                    ->visible(fn (?SiteText $record) => $record && ! $record->editable)
                    ->columnSpanFull(),
            ])->columns(2),
            Tabs::make('Translations')->tabs($tabs)->columnSpanFull(),
        ]);
    }

    /** Validation: same `{placeholders}` as the default of that locale, balanced braces. */
    public static function placeholderRule(?SiteText $record, string $locale): Closure
    {
        return function (string $attribute, mixed $value, Closure $fail) use ($record, $locale) {
            if (! is_string($value) || trim($value) === '' || ! $record) {
                return;
            }
            $default = $record->defaultFor($locale) ?? '';
            $required = IcuPlaceholders::tokens($default);
            if (! IcuPlaceholders::balanced($value)) {
                $fail('Curly braces are not balanced.'.static::requiredHint($required));
            } elseif (IcuPlaceholders::tokens($value) !== $required) {
                $fail('The placeholders must match the default text.'.static::requiredHint($required));
            }
        };
    }

    private static function requiredHint(array $required): string
    {
        return $required === []
            ? ' This text must not contain any {placeholder}.'
            : ' Required placeholders: '.implode(', ', array_map(fn ($t) => '{'.$t.'}', $required)).'.';
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('key')->searchable()->copyable()->sortable(),
                TextColumn::make('group')->badge()->sortable(),
                TextColumn::make('default_value.en')->label('English default')
                    ->limit(60)->tooltip(fn (SiteText $r) => $r->default_value['en'] ?? null)->wrap()
                    ->searchable(query: fn (Builder $query, string $search) => $query->where('default_value->en', 'like', "%{$search}%")),
                TextColumn::make('overridden')->label('Overridden in')->badge()->color('success')
                    ->state(fn (SiteText $r) => array_map('strtoupper', array_keys($r->overrides()))),
                TextColumn::make('editable')->label('Status')->badge()
                    ->state(fn (SiteText $r) => $r->editable ? 'Editable' : 'Locked (ICU)')
                    ->color(fn (string $state) => $state === 'Editable' ? 'gray' : 'warning')
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                SelectFilter::make('group')->options(fn () => SiteText::query()->distinct()->orderBy('group')->pluck('group', 'group')->all()),
                Filter::make('has_override')->label('Has override')->toggle()
                    ->query(fn (Builder $query) => $query->whereNotNull('value')),
            ])
            ->groups([Group::make('group')->label('Group')->collapsible()])
            ->defaultGroup('group')
            ->defaultSort('key')
            ->paginated([25, 50, 100])
            ->defaultPaginationPageOption(50)
            ->recordClasses(fn (SiteText $r) => $r->editable ? null : 'opacity-50')
            ->recordActions([EditAction::make()->label(fn (SiteText $r) => $r->editable ? 'Edit' : 'View')])
            ->toolbarActions([BulkActionGroup::make([
                BulkAction::make('reset')->label('Reset selected to default')->icon(Heroicon::OutlinedArrowUturnLeft)
                    ->color('danger')->requiresConfirmation()
                    ->modalDescription('All overrides (every language) of the selected texts will be removed.')
                    ->action(function (Collection $records) {
                        // One save per record so the revalidation hook fires.
                        $records->each(fn (SiteText $r) => $r->update(['value' => null]));
                        Notification::make()->title('Reset to default')->body($records->count().' text(s) reset.')->success()->send();
                    })
                    ->deselectRecordsAfterCompletion(),
            ])]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ListSiteTexts::route('/'),
            'edit' => EditSiteText::route('/{record}/edit'),
        ];
    }
}
