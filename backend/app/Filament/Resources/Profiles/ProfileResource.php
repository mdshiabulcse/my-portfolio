<?php

namespace App\Filament\Resources\Profiles;

use App\Filament\Resources\Profiles\Pages\EditProfile;
use App\Filament\Resources\Profiles\Pages\ListProfiles;
use App\Filament\Support\LocaleTabs;
use App\Models\Profile;
use BackedEnum;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Table;
use UnitEnum;

/** Singleton: the index page redirects straight to the one profile record. */
class ProfileResource extends Resource
{
    protected static ?string $model = Profile::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedUser;

    protected static string|UnitEnum|null $navigationGroup = 'Profile';

    protected static ?int $navigationSort = 1;

    protected static ?string $modelLabel = 'profile';

    public static function canCreate(): bool
    {
        return false;
    }

    public static function canDelete($record): bool
    {
        return false;
    }

    public static function form(Schema $schema): Schema
    {
        $stat = fn (string $name, string $label) => Repeater::make($name)->label($label)->schema([
            TextInput::make('value')->required()->maxLength(20),
            LocaleTabs::text('label', 'Label'),
        ])->defaultItems(0)->collapsible()->columnSpanFull();

        return $schema->components([
            Section::make('Identity')->schema([
                TextInput::make('name')->required()->maxLength(255),
                LocaleTabs::text('headline', 'Headline'),
                LocaleTabs::text('tagline', 'Tagline'),
                LocaleTabs::text('tagline_secondary', 'Secondary tagline', required: false),
                LocaleTabs::textarea('intro', 'Short intro (shown in the home hero, 1–2 sentences)', rows: 3),
                TextInput::make('location')->maxLength(255),
                TextInput::make('email')->email()->maxLength(255),
                TextInput::make('years_experience')->numeric()->minValue(0)->maxValue(80)->required(),
                Toggle::make('available_for_work')->default(true),
                FileUpload::make('avatar')->image()->avatar()->disk('public')->directory('profile')->imageEditor(),
                FileUpload::make('cv_path')->label('CV (PDF)')->acceptedFileTypes(['application/pdf'])->disk('public')->directory('profile'),
            ])->columns(2),
            Section::make('About')->schema([
                LocaleTabs::textarea('summary', 'Summary', rows: 6),
                LocaleTabs::rich('story', 'Story (village story)'),
            ]),
            Section::make('Links, stats and facts')->schema([
                Repeater::make('socials')->schema([
                    Select::make('type')->options([
                        'linkedin' => 'LinkedIn', 'github' => 'GitHub', 'website' => 'Website', 'twitter' => 'X / Twitter',
                        'youtube' => 'YouTube', 'facebook' => 'Facebook', 'instagram' => 'Instagram',
                    ])->required(),
                    TextInput::make('label')->required()->maxLength(50),
                    TextInput::make('url')->url()->required()->maxLength(255),
                ])->columns(3)->defaultItems(0)->columnSpanFull(),
                $stat('stats', 'Stats (hero numbers)'),
                $stat('facts', 'Facts (highlights)'),
            ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table;
    }

    public static function getPages(): array
    {
        return [
            'index' => ListProfiles::route('/'),
            'edit' => EditProfile::route('/{record}/edit'),
        ];
    }
}
