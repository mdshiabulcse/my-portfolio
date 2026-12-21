<?php

namespace Tests\Feature;

use App\Filament\Resources\SiteSettings\Pages\EditSiteSetting;
use App\Filament\Resources\SiteTexts\Pages\EditSiteText;
use App\Filament\Resources\SiteTexts\Pages\ListSiteTexts;
use App\Jobs\RevalidateFrontend;
use App\Models\SiteSetting;
use App\Models\SiteText;
use App\Models\User;
use App\Support\TrackingIds;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Queue;
use Livewire\Livewire;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class SiteTextsAndSettingsTest extends TestCase
{
    use RefreshDatabase;

    private string $dir;

    protected function setUp(): void
    {
        parent::setUp();
        $this->dir = sys_get_temp_dir().'/messages_'.uniqid();
        File::ensureDirectoryExists($this->dir);
        $this->writeMessages();
    }

    protected function tearDown(): void
    {
        File::deleteDirectory($this->dir);
        parent::tearDown();
    }

    private function writeMessages(array $extra = []): void
    {
        foreach (['en', 'bn', 'fr', 'es', 'zh', 'ja'] as $l) {
            $data = [
                'home' => ['ctaTitle' => "CTA {$l}", 'greet' => "Hello {name} from {$l}"],
                'blog' => ['resultsFor' => '{count, plural, one {# result} other {# results}} for “{q}”'],
                'footer' => ['blurb' => "Blurb {$l}"],
            ];
            $data = array_replace($data, $extra);
            File::put("{$this->dir}/{$l}.json", json_encode($data, JSON_UNESCAPED_UNICODE));
        }
    }

    private function import(array $args = []): void
    {
        $this->artisan('site-texts:import', ['--path' => $this->dir] + $args)->assertSuccessful();
    }

    public function test_import_creates_keys_for_all_locales_and_marks_plural_non_editable(): void
    {
        $this->import();

        $this->assertSame(4, SiteText::count());
        $t = SiteText::firstWhere('key', 'home.greet');
        $this->assertSame('home', $t->group);
        $this->assertSame(['en', 'bn', 'fr', 'es', 'zh', 'ja'], array_keys($t->default_value));
        $this->assertTrue($t->editable);
        $this->assertFalse(SiteText::firstWhere('key', 'blog.resultsFor')->editable);
    }

    public function test_import_is_idempotent_and_keeps_overrides_but_refreshes_defaults(): void
    {
        $this->import();
        $this->artisan('site-texts:import', ['--path' => $this->dir])
            ->expectsOutputToContain('0 created, 0 updated, 0 removed')->assertSuccessful();
        $this->assertSame(4, SiteText::count());

        SiteText::firstWhere('key', 'home.ctaTitle')->update(['value' => ['en' => 'Mine']]);
        $this->writeMessages(['home' => ['ctaTitle' => 'New default', 'greet' => 'Hi {name}'], 'footer' => []]);
        $this->import();

        $t = SiteText::firstWhere('key', 'home.ctaTitle');
        $this->assertSame(['en' => 'Mine'], $t->value);
        $this->assertSame('New default', $t->default_value['en']);
        $this->assertNull(SiteText::firstWhere('key', 'footer.blurb'), 'removed key without override is deleted');
    }

    public function test_removed_keys_with_overrides_are_kept_and_force_clears_overrides(): void
    {
        $this->import();
        SiteText::firstWhere('key', 'footer.blurb')->update(['value' => ['en' => 'Keep me']]);
        SiteText::firstWhere('key', 'home.ctaTitle')->update(['value' => ['fr' => 'Garde']]);
        foreach (['en', 'bn', 'fr', 'es', 'zh', 'ja'] as $l) {
            File::put("{$this->dir}/{$l}.json", json_encode(['home' => ['ctaTitle' => 'x', 'greet' => 'y {name}']]));
        }

        $this->import();
        $this->assertNotNull(SiteText::firstWhere('key', 'footer.blurb'));

        $this->import(['--force' => true]);
        $this->assertNull(SiteText::firstWhere('key', 'home.ctaTitle')->value);
    }

    public function test_texts_endpoint_returns_only_exact_locale_valid_overrides(): void
    {
        $this->import();
        SiteText::firstWhere('key', 'home.ctaTitle')->update(['value' => ['en' => 'English CTA', 'bn' => 'বাংলা']]);
        SiteText::firstWhere('key', 'home.greet')->update(['value' => ['en' => 'Hi {name}!', 'fr' => 'Salut {nom}']]);
        SiteText::firstWhere('key', 'footer.blurb')->update(['value' => ['en' => '   ']]);
        SiteText::firstWhere('key', 'blog.resultsFor')->update(['value' => ['en' => 'hacked']]);

        $this->getJson('/api/v1/texts?locale=en')->assertOk()
            ->assertExactJson(['data' => ['home.ctaTitle' => 'English CTA', 'home.greet' => 'Hi {name}!']])
            ->assertHeader('Cache-Control', 'max-age=60, public');
        $this->getJson('/api/v1/texts?locale=bn')->assertExactJson(['data' => ['home.ctaTitle' => 'বাংলা']]);
        // fr override has a wrong placeholder -> skipped
        $this->getJson('/api/v1/texts?locale=fr')->assertExactJson(['data' => []]);
    }

    public function test_texts_endpoint_empty_is_a_json_object(): void
    {
        $this->assertSame('{"data":{}}', $this->get('/api/v1/texts?locale=ja')->getContent());
    }

    public function test_settings_defaults_and_updates(): void
    {
        $this->getJson('/api/v1/settings')->assertOk()->assertJson(['data' => [
            'hero_scene' => 'land',
            'home' => [
                'latest_work' => ['show' => true, 'limit' => 3],
                'latest_writing' => ['show' => true, 'limit' => 3],
                'latest_research' => ['show' => true, 'limit' => 3],
                'about' => ['show' => true], 'experience' => ['show' => true],
                'testimonials' => ['show' => true], 'cta' => ['show' => true],
            ],
        ]])->assertJsonStructure(['data' => ['updated_at']]);

        SiteSetting::current()->update(['hero_scene' => 'river', 'home' => ['latest_work' => ['show' => false, 'limit' => 9], 'cta' => ['show' => false]]]);

        $this->getJson('/api/v1/settings')->assertJsonPath('data.hero_scene', 'river')
            ->assertJsonPath('data.home.latest_work', ['show' => false, 'limit' => 6])
            ->assertJsonPath('data.home.cta.show', false)
            ->assertJsonPath('data.home.about.show', true);
    }

    public function test_admin_pages_render(): void
    {
        $this->import();
        $this->actingAs(User::factory()->create());

        $this->get('/admin/site-texts')->assertOk();
        $this->get('/admin/site-texts/'.SiteText::firstWhere('key', 'home.greet')->id.'/edit')->assertOk();
        $this->get('/admin/site-texts/'.SiteText::firstWhere('key', 'blog.resultsFor')->id.'/edit')->assertOk();
        $this->get('/admin/site-settings')->assertRedirect('/admin/site-settings/'.SiteSetting::current()->id.'/edit');
        $this->get('/admin/site-settings/'.SiteSetting::current()->id.'/edit')->assertOk();
    }

    public function test_list_shows_texts_and_filters(): void
    {
        $this->import();
        $this->actingAs(User::factory()->create());
        $over = SiteText::firstWhere('key', 'home.ctaTitle');
        $over->update(['value' => ['en' => 'X']]);

        Livewire::test(ListSiteTexts::class)
            ->assertCanSeeTableRecords(SiteText::all())
            ->filterTable('has_override')
            ->assertCanSeeTableRecords([$over])
            ->assertCanNotSeeTableRecords(SiteText::where('id', '!=', $over->id)->get());
    }

    public function test_edit_validates_placeholders_and_saves_with_revalidation(): void
    {
        $this->import();
        $this->actingAs(User::factory()->create());
        $text = SiteText::firstWhere('key', 'home.greet');

        Livewire::test(EditSiteText::class, ['record' => $text->getRouteKey()])
            ->fillForm(['value' => ['en' => 'Hello there']])
            ->call('save')->assertHasFormErrors(['value.en']);
        Livewire::test(EditSiteText::class, ['record' => $text->getRouteKey()])
            ->fillForm(['value' => ['en' => 'Hello {name']])
            ->call('save')->assertHasFormErrors(['value.en']);
        Livewire::test(EditSiteText::class, ['record' => $text->getRouteKey()])
            ->fillForm(['value' => ['fr' => 'Salut {name} {extra}']])
            ->call('save')->assertHasFormErrors(['value.fr']);
        $this->assertNull($text->fresh()->value);

        config(['portfolio.frontend_url' => 'http://front.test', 'portfolio.revalidate_secret' => 's3cret']);
        Http::fake(['front.test/*' => Http::response(['revalidated' => true])]);

        Livewire::test(EditSiteText::class, ['record' => $text->getRouteKey()])
            ->fillForm(['value' => ['en' => 'Howdy {name}', 'bn' => '']])
            ->call('save')->assertHasNoFormErrors();

        $this->assertSame(['en' => 'Howdy {name}'], $text->fresh()->value);
        Http::assertSent(fn (Request $r) => $r->url() === 'http://front.test/api/revalidate' && $r->data() === ['tags' => ['texts']]);
    }

    public function test_reset_actions_clear_overrides(): void
    {
        $this->import();
        $this->actingAs(User::factory()->create());
        $a = SiteText::firstWhere('key', 'home.greet');
        $b = SiteText::firstWhere('key', 'home.ctaTitle');
        $a->update(['value' => ['en' => 'Hi {name}']]);
        $b->update(['value' => ['en' => 'Custom']]);

        Livewire::test(EditSiteText::class, ['record' => $a->getRouteKey()])
            ->callAction('reset');
        $this->assertNull($a->fresh()->value);

        Livewire::test(ListSiteTexts::class)
            ->callTableBulkAction('reset', [$b]);
        $this->assertNull($b->fresh()->value);
    }

    public function test_deleting_a_text_revalidates(): void
    {
        $this->import();
        Queue::fake();
        SiteText::firstWhere('key', 'home.greet')->delete();
        Queue::assertPushed(RevalidateFrontend::class, fn ($j) => $j->tags === ['texts']);
    }

    public function test_settings_form_saves(): void
    {
        $this->actingAs(User::factory()->create());
        $s = SiteSetting::current();

        Livewire::test(EditSiteSetting::class, ['record' => $s->getRouteKey()])
            ->fillForm(['hero_scene' => 'pond', 'home' => ['latest_work' => ['show' => true, 'limit' => 7]]])
            ->call('save')->assertHasFormErrors(['home.latest_work.limit']);

        Livewire::test(EditSiteSetting::class, ['record' => $s->getRouteKey()])
            ->fillForm(['hero_scene' => 'pond', 'home' => ['latest_work' => ['show' => true, 'limit' => 5], 'cta' => ['show' => false]]])
            ->call('save')->assertHasNoFormErrors();

        $s->refresh();
        $this->assertSame('pond', $s->hero_scene);
        $this->assertSame(5, $s->homeConfig()['latest_work']['limit']);
        $this->assertFalse($s->homeConfig()['cta']['show']);
    }

    public static function googleIds(): array
    {
        return [
            'ga4' => ['G-ABC123DEF4', true], 'gtm' => ['GTM-ABC123', true], 'ads' => ['AW-123456789', true],
            'lower' => ['g-abc123def4', true], 'padded' => ['  GTM-ABC123 ', true],
            'script' => ['<script>alert(1)</script>', false], 'quote' => ['G-ABC123"x', false],
            'space' => ['G-ABC 12345', false], 'short' => ['G-AB', false], 'aw letters' => ['AW-ABCDEFG', false],
            'prefix' => ['X-ABC123DEF4', false],
        ];
    }

    #[DataProvider('googleIds')]
    public function test_google_id_validation(string $id, bool $valid): void
    {
        $this->actingAs(User::factory()->create());
        $t = Livewire::test(EditSiteSetting::class, ['record' => SiteSetting::current()->getRouteKey()])
            ->fillForm(['google_tag_id' => $id])->call('save');
        $valid ? $t->assertHasNoFormErrors() : $t->assertHasFormErrors(['google_tag_id']);
        $expected = $valid ? strtoupper(trim($id)) : null;
        $this->assertSame($expected, SiteSetting::current()->google_tag_id);
        $this->assertSame($expected, TrackingIds::google($id));
    }

    public function test_pixel_id_validation(): void
    {
        foreach (['1234567890' => true, '123456789012345' => true, '123' => false, '12345678901234567890123' => false, '12345 67890' => false, "1234567890'" => false, 'abcdefghij' => false] as $id => $valid) {
            $this->assertSame($valid, TrackingIds::pixel((string) $id) !== null, (string) $id);
        }
        $this->actingAs(User::factory()->create());
        Livewire::test(EditSiteSetting::class, ['record' => SiteSetting::current()->getRouteKey()])
            ->fillForm(['facebook_pixel_id' => '12ab'])->call('save')->assertHasFormErrors(['facebook_pixel_id']);
    }

    public function test_settings_api_tracking_shape_defaults_and_normalisation(): void
    {
        $this->getJson('/api/v1/settings')->assertOk()->assertJsonPath('data.tracking', [
            'google_tag_id' => null, 'facebook_pixel_id' => null, 'require_consent' => true,
        ]);

        SiteSetting::current()->update(['google_tag_id' => ' gtm-abc123 ', 'facebook_pixel_id' => ' 1234567890 ', 'tracking_require_consent' => false]);
        $this->getJson('/api/v1/settings')->assertJsonPath('data.tracking', [
            'google_tag_id' => 'GTM-ABC123', 'facebook_pixel_id' => '1234567890', 'require_consent' => false,
        ]);
    }

    public function test_invalid_stored_tracking_ids_are_returned_as_null(): void
    {
        SiteSetting::current()->update(['google_tag_id' => "G-ABC123');alert(1)//", 'facebook_pixel_id' => '12x']);
        $this->getJson('/api/v1/settings')->assertJsonPath('data.tracking.google_tag_id', null)
            ->assertJsonPath('data.tracking.facebook_pixel_id', null);
    }

    public function test_admin_saves_tracking_and_revalidates_settings(): void
    {
        config(['portfolio.frontend_url' => 'http://front.test', 'portfolio.revalidate_secret' => 's3cret']);
        Http::fake(['front.test/*' => Http::response(['revalidated' => true])]);
        $this->actingAs(User::factory()->create());
        $s = SiteSetting::current();

        Livewire::test(EditSiteSetting::class, ['record' => $s->getRouteKey()])
            ->assertSee('Tracking & analytics')
            ->fillForm(['google_tag_id' => 'g-abc123def4', 'facebook_pixel_id' => '123456789012345', 'tracking_require_consent' => 0])
            ->call('save')->assertHasNoFormErrors();

        $s->refresh();
        $this->assertSame('G-ABC123DEF4', $s->google_tag_id);
        $this->assertSame('123456789012345', $s->facebook_pixel_id);
        $this->assertFalse($s->tracking_require_consent);
        Http::assertSent(fn (Request $r) => $r->url() === 'http://front.test/api/revalidate' && $r->data() === ['tags' => ['settings']]);
    }

    public function test_tracking_falls_back_to_server_env_defaults(): void
    {
        config(['portfolio.tracking' => ['google_tag_id' => 'gtm-envtag1', 'facebook_pixel_id' => '999999999999', 'require_consent' => false]]);

        $this->getJson('/api/v1/settings')->assertOk()->assertJsonPath('data.tracking', [
            'google_tag_id' => 'GTM-ENVTAG1', 'facebook_pixel_id' => '999999999999', 'require_consent' => false,
        ]);
    }

    public function test_admin_values_win_over_server_env_defaults(): void
    {
        config(['portfolio.tracking' => ['google_tag_id' => 'GTM-ENVTAG1', 'facebook_pixel_id' => '999999999999', 'require_consent' => false]]);
        SiteSetting::current()->update(['google_tag_id' => 'G-ADMIN12345', 'facebook_pixel_id' => '123456789012345', 'tracking_require_consent' => true]);

        $this->getJson('/api/v1/settings')->assertJsonPath('data.tracking', [
            'google_tag_id' => 'G-ADMIN12345', 'facebook_pixel_id' => '123456789012345', 'require_consent' => true,
        ]);
    }

    public function test_each_tracking_field_falls_back_independently_and_invalid_env_is_ignored(): void
    {
        config(['portfolio.tracking' => ['google_tag_id' => "G-1');alert(1);//", 'facebook_pixel_id' => '999999999999', 'require_consent' => true]]);
        SiteSetting::current()->update(['google_tag_id' => null, 'facebook_pixel_id' => null, 'tracking_require_consent' => null]);

        $this->getJson('/api/v1/settings')->assertJsonPath('data.tracking', [
            'google_tag_id' => null, 'facebook_pixel_id' => '999999999999', 'require_consent' => true,
        ]);

        SiteSetting::current()->update(['tracking_require_consent' => false]);
        $this->getJson('/api/v1/settings')->assertJsonPath('data.tracking.require_consent', false);
    }

    public function test_blank_consent_choice_in_admin_means_use_server_default(): void
    {
        Http::fake();
        $this->actingAs(User::factory()->create());
        $setting = SiteSetting::current();
        $setting->update(['tracking_require_consent' => true]);

        Livewire::test(EditSiteSetting::class, ['record' => $setting->getRouteKey()])
            ->fillForm(['tracking_require_consent' => null])
            ->call('save')
            ->assertHasNoFormErrors();

        $this->assertNull($setting->fresh()->tracking_require_consent);
    }
}
