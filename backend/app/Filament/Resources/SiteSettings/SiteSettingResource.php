<?php

namespace App\Filament\Resources\SiteSettings;

use App\Filament\Resources\SiteSettings\Pages\EditSiteSetting;
use App\Filament\Resources\SiteSettings\Pages\ListSiteSettings;
use App\Models\SiteSetting;
use App\Support\TrackingIds;
use BackedEnum;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Model;
use UnitEnum;

/** Singleton: the index page redirects straight to the one settings record. */
class SiteSettingResource extends Resource
{
    protected static ?string $model = SiteSetting::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedAdjustmentsHorizontal;

    protected static string|UnitEnum|null $navigationGroup = 'Website';

    protected static ?int $navigationSort = 1;

    protected static ?string $modelLabel = 'site settings';

    protected static ?string $pluralModelLabel = 'Site settings';

    protected static ?string $navigationLabel = 'Site settings';

    public static function canCreate(): bool
    {
        return false;
    }

    public static function canDelete(Model $record): bool
    {
        return false;
    }

    public static function form(Schema $schema): Schema
    {
        $listed = fn (string $name, string $label, string $help) => [
            Toggle::make("home.{$name}.show")->label("Show: {$label}")->default(true)->live()->helperText($help),
            TextInput::make("home.{$name}.limit")->label("{$label}: how many items")->numeric()->integer()
                ->minValue(1)->maxValue(6)->default(3)->required()
                ->disabled(fn ($get) => ! $get("home.{$name}.show"))
                ->helperText('Between 1 and 6.'),
        ];
        $simple = fn (string $name, string $label, string $help) => Toggle::make("home.{$name}.show")
            ->label("Show: {$label}")->default(true)->helperText($help);

        return $schema->components([
            Section::make('Hero')->description('The first screen of the home page.')->schema([
                Select::make('hero_scene')->label('Hero illustration')->options(SiteSetting::SCENES)
                    ->default('land')->required()->helperText('The village scene drawn in the home hero.'),
            ]),
            Section::make('Home page sections')
                ->description('Turn sections on or off and choose how many items the lists show. Hidden sections are removed from the home page.')
                ->schema([
                    ...$listed('latest_work', 'Latest work', 'The newest projects.'),
                    ...$listed('latest_writing', 'Latest writing', 'The newest blog posts.'),
                    ...$listed('latest_research', 'Latest research', 'The newest research notes.'),
                    $simple('about', 'About', 'The short introduction block.'),
                    $simple('experience', 'Experience', 'The experience timeline.'),
                    $simple('testimonials', 'Testimonials', 'Quotes from clients and colleagues.'),
                    $simple('cta', 'Call to action', 'The closing "let us talk" banner.'),
                ])->columns(2),
            Section::make('Tracking & analytics')
                ->description('Optional visitor analytics. A value entered here wins over the server .env defaults (GOOGLE_TAG_ID, FACEBOOK_PIXEL_ID, TRACKING_REQUIRE_CONSENT). Leave a field empty to use the .env default, if any.')
                ->schema([
                    TextInput::make('google_tag_id')->label('Google tag ID')->maxLength(20)
                        ->placeholder('G-XXXXXXXXXX')
                        ->dehydrateStateUsing(fn ($state) => filled($state) ? strtoupper(trim($state)) : null)
                        ->rule(fn () => function (string $attribute, $value, \Closure $fail) {
                            if (filled($value) && ! preg_match(TrackingIds::GOOGLE_PATTERN, strtoupper(trim($value)))) {
                                $fail('Enter a valid Google ID: G-XXXXXXXXXX (GA4), GTM-XXXXXXX (Tag Manager) or AW-123456789 (Google Ads), with no spaces or quotes.');
                            }
                        })
                        ->helperText(fn () => 'GA4 measurement ID like G-XXXXXXXXXX, Google Tag Manager container like GTM-XXXXXXX, or Google Ads ID like AW-123456789. Leave empty to use the server default'.(TrackingIds::google(config('portfolio.tracking.google_tag_id')) ? ' ('.TrackingIds::google(config('portfolio.tracking.google_tag_id')).' from .env).' : ' (none set in .env, so tracking is off).')),
                    TextInput::make('facebook_pixel_id')->label('Facebook (Meta) Pixel ID')->maxLength(20)
                        ->dehydrateStateUsing(fn ($state) => filled($state) ? trim($state) : null)
                        ->rule(fn () => function (string $attribute, $value, \Closure $fail) {
                            if (filled($value) && ! preg_match(TrackingIds::PIXEL_PATTERN, trim($value))) {
                                $fail('The Pixel ID must be 10 to 20 digits, with no letters, spaces or quotes.');
                            }
                        })
                        ->helperText(fn () => 'Numeric ID from Meta Events Manager. Leave empty to use the server default'.(TrackingIds::pixel(config('portfolio.tracking.facebook_pixel_id')) ? ' ('.TrackingIds::pixel(config('portfolio.tracking.facebook_pixel_id')).' from .env).' : ' (none set in .env, so the Pixel is off).')),
                    Select::make('tracking_require_consent')->label('Cookie consent banner')
                        ->options([1 => 'Ask visitors for consent before tracking', 0 => 'Do not ask (track immediately)'])
                        ->placeholder(fn () => 'Use the server default ('.(config('portfolio.tracking.require_consent') ? 'ask for consent' : 'do not ask').')')
                        ->formatStateUsing(fn ($state) => $state === null ? null : (int) $state)
                        ->dehydrateStateUsing(fn ($state) => $state === null || $state === '' ? null : (bool) (int) $state)
                        ->columnSpanFull()
                        ->helperText('Asking shows a cookie banner and loads no tracking until the visitor accepts. It is required by GDPR/ePrivacy for visitors in the EU/UK and recommended everywhere.'),
                ])->columns(2),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table;
    }

    public static function getPages(): array
    {
        return [
            'index' => ListSiteSettings::route('/'),
            'edit' => EditSiteSetting::route('/{record}/edit'),
        ];
    }
}
