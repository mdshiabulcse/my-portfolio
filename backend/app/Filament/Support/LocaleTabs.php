<?php

namespace App\Filament\Support;

use Filament\Forms\Components\Field;
use Filament\Forms\Components\RichEditor;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Components\Tabs;
use Filament\Schemas\Components\Tabs\Tab;

/**
 * Builds a Tabs component with one input per locale for a JSON translatable attribute.
 * Field names are "<attribute>.<locale>" (e.g. "title.en"). English is required (when $required), others optional.
 */
class LocaleTabs
{
    public static function text(string $attribute, ?string $label = null, bool $required = true, int $maxLength = 255): Tabs
    {
        return self::make($attribute, $label, fn (string $name, string $locale) => TextInput::make($name)->maxLength($maxLength), $required);
    }

    public static function textarea(string $attribute, ?string $label = null, bool $required = false, int $rows = 4, int $maxLength = 5000): Tabs
    {
        return self::make($attribute, $label, fn (string $name, string $locale) => Textarea::make($name)->rows($rows)->maxLength($maxLength), $required);
    }

    public static function rich(string $attribute, ?string $label = null, bool $required = false): Tabs
    {
        return self::make($attribute, $label, fn (string $name, string $locale) => RichEditor::make($name)
            ->fileAttachmentsDisk('public')
            ->fileAttachmentsDirectory('attachments'), $required);
    }

    /** @param  callable(string,string):Field  $factory */
    public static function make(string $attribute, ?string $label, callable $factory, bool $required): Tabs
    {
        $label ??= str($attribute)->replace('_', ' ')->title()->toString();
        $default = config('portfolio.default_locale');

        $tabs = [];
        foreach (config('portfolio.locales') as $code => $native) {
            $field = $factory("{$attribute}.{$code}", $code)
                ->label($label.' ('.strtoupper($code).')')
                ->required($required && $code === $default);

            $tabs[] = Tab::make($native)->schema([$field]);
        }

        return Tabs::make($label.' translations')->tabs($tabs)->columnSpanFull();
    }
}
