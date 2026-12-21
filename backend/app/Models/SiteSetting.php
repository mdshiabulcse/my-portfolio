<?php

namespace App\Models;

use App\Models\Concerns\RevalidatesFrontend;
use App\Support\TrackingIds;
use Illuminate\Database\Eloquent\Model;

/** Singleton: home-page and layout settings. */
class SiteSetting extends Model
{
    use RevalidatesFrontend;

    public const SCENES = ['land' => 'Land', 'paddy' => 'Paddy field', 'river' => 'River', 'pond' => 'Pond', 'village' => 'Village'];

    public const DEFAULT_HOME = [
        'latest_work' => ['show' => true, 'limit' => 3],
        'latest_writing' => ['show' => true, 'limit' => 3],
        'latest_research' => ['show' => true, 'limit' => 3],
        'about' => ['show' => true],
        'experience' => ['show' => true],
        'testimonials' => ['show' => true],
        'cta' => ['show' => true],
    ];

    protected $guarded = [];

    protected function casts(): array
    {
        return ['home' => 'array', 'tracking_require_consent' => 'boolean'];
    }

    /** The singleton (created with defaults on first access). */
    public static function current(): self
    {
        return static::query()->first() ?? static::query()->create(['hero_scene' => 'land', 'home' => self::DEFAULT_HOME, 'tracking_require_consent' => null]);
    }

    /** Home-page config merged over the defaults, with limits clamped to 1-6. */
    public function homeConfig(): array
    {
        $stored = is_array($this->home) ? $this->home : [];
        $out = [];
        foreach (self::DEFAULT_HOME as $section => $defaults) {
            $row = ['show' => (bool) ($stored[$section]['show'] ?? $defaults['show'])];
            if (array_key_exists('limit', $defaults)) {
                $row['limit'] = max(1, min(6, (int) ($stored[$section]['limit'] ?? $defaults['limit'])));
            }
            $out[$section] = $row;
        }

        return $out;
    }

    /**
     * Public tracking config. Precedence: the admin's value, then the server .env default (config portfolio.tracking).
     * Invalid ids (stored or from .env) are never returned: they come back as null.
     */
    public function trackingConfig(): array
    {
        $env = config('portfolio.tracking');

        return [
            'google_tag_id' => TrackingIds::google($this->google_tag_id) ?? TrackingIds::google($env['google_tag_id'] ?? null),
            'facebook_pixel_id' => TrackingIds::pixel($this->facebook_pixel_id) ?? TrackingIds::pixel($env['facebook_pixel_id'] ?? null),
            'require_consent' => $this->tracking_require_consent ?? (bool) ($env['require_consent'] ?? true),
        ];
    }

    public function heroScene(): string
    {
        return array_key_exists($this->hero_scene, self::SCENES) ? $this->hero_scene : 'land';
    }

    public function revalidationTags(?string $slug = null): array
    {
        return ['settings'];
    }
}
