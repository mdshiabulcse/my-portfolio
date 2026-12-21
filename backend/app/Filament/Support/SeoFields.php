<?php

namespace App\Filament\Support;

use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Component;
use Filament\Schemas\Components\Section;

/** Reusable SEO form pieces (per-content Section and the page-SEO fields). */
class SeoFields
{
    public const TITLE_MAX = 70;

    public const DESCRIPTION_MAX = 170;

    /** @return list<Component> */
    public static function fields(string $title, string $description, string $image, string $noindex): array
    {
        return [
            LocaleTabs::make($title, 'SEO title', fn (string $name) => TextInput::make($name)
                ->maxLength(self::TITLE_MAX)
                ->helperText('Recommended: about 60 characters shown in Google (max 70). Leave empty = automatic.'), false),
            LocaleTabs::make($description, 'SEO description', fn (string $name) => Textarea::make($name)
                ->rows(3)->maxLength(self::DESCRIPTION_MAX)
                ->helperText('Recommended: 120-160 characters (max 170). Leave empty = automatic.'), false),
            self::image($image),
            Toggle::make($noindex)->label('Hide this page from search engines (noindex)')
                ->helperText('Search engines will still follow links but will not list this page.'),
        ];
    }

    public static function image(string $name): FileUpload
    {
        return FileUpload::make($name)->label('Social image')
            ->image()->disk('public')->directory('seo')
            ->acceptedFileTypes(['image/jpeg', 'image/png', 'image/webp'])->maxSize(5120)
            ->imageResizeMode('cover')->imageResizeTargetWidth('1200')->imageResizeTargetHeight('630')->imageResizeUpscale(false)
            ->imageEditor()->imageEditorAspectRatioOptions(['1200:630'])
            ->helperText('Shown when the page is shared (1200x630, JPG/PNG/WebP, up to 5 MB). Leave empty = automatic (cover image, then the site card).');
    }

    public static function section(): Section
    {
        return Section::make('SEO')
            ->description('How this page appears in Google and when shared. Leave a field empty to use the automatic value.')
            ->schema(self::fields('seo_title', 'seo_description', 'seo_image', 'seo_noindex'))
            ->collapsible()->collapsed();
    }
}
