<?php

namespace App\Support;

/** Helpers for the simple `{name}` placeholders used in website texts. */
class IcuPlaceholders
{
    /** Sorted unique contents of every `{...}` token. @return list<string> */
    public static function tokens(string $text): array
    {
        preg_match_all('/\{([^{}]*)\}/', $text, $m);
        $tokens = array_values(array_unique($m[1]));
        sort($tokens);

        return $tokens;
    }

    public static function balanced(string $text): bool
    {
        $depth = 0;
        foreach (str_split($text) as $char) {
            if ($char === '{') {
                $depth++;
            } elseif ($char === '}' && --$depth < 0) {
                return false;
            }
        }

        return $depth === 0;
    }

    /** Does an override keep exactly the default's placeholders with balanced braces? */
    public static function compatible(string $override, string $default): bool
    {
        return self::balanced($override) && self::tokens($override) === self::tokens($default);
    }

    /** Does the text use ICU plural/select syntax? */
    public static function isIcuComplex(string $text): bool
    {
        return (bool) preg_match('/\{\s*[\w.]+\s*,\s*(plural|select|selectordinal)\s*,/i', $text);
    }
}
