<?php

namespace App\Support;

/** Validation and normalisation of tracking ids (they are injected into scripts by the frontend). */
class TrackingIds
{
    public const GOOGLE_PATTERN = '/^(G-[A-Z0-9]{6,12}|GTM-[A-Z0-9]{5,10}|AW-[0-9]{6,12})$/';

    public const PIXEL_PATTERN = '/^[0-9]{10,20}$/';

    /** Trimmed + upper-cased id, or null when empty or invalid. */
    public static function google(?string $value): ?string
    {
        $v = strtoupper(trim((string) $value));

        return preg_match(self::GOOGLE_PATTERN, $v) === 1 ? $v : null;
    }

    /** Trimmed id, or null when empty or invalid. */
    public static function pixel(?string $value): ?string
    {
        $v = trim((string) $value);

        return preg_match(self::PIXEL_PATTERN, $v) === 1 ? $v : null;
    }
}
