<?php

namespace Tests\Feature;

use App\Filament\Resources\PageSeos\Pages\EditPageSeo;
use App\Filament\Resources\PageSeos\Pages\ListPageSeos;
use App\Filament\Resources\Posts\Pages\EditPost;
use App\Filament\Resources\Projects\Pages\EditProject;
use App\Filament\Resources\ResearchNotes\Pages\EditResearchNote;
use App\Models\PageSeo;
use App\Models\Post;
use App\Models\Project;
use App\Models\ResearchNote;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Livewire\Livewire;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class SeoTest extends TestCase
{
    use RefreshDatabase;

    public static function contentTypes(): array
    {
        return [
            'post' => [Post::class, '/api/v1/posts/', 'excerpt', EditPost::class],
            'research' => [ResearchNote::class, '/api/v1/research/', 'summary', EditResearchNote::class],
            'project' => [Project::class, '/api/v1/projects/', 'summary', EditProject::class],
        ];
    }

    private function make(string $model, string $field, array $extra = []): object
    {
        return $model::factory()->create([
            'slug' => 'seo-item',
            'title' => ['en' => 'Plain title', 'fr' => 'Titre simple'],
            $field => ['en' => 'Plain description', 'fr' => 'Description simple'],
            ...$extra,
        ]);
    }

    #[DataProvider('contentTypes')]
    public function test_detail_seo_falls_back_to_content(string $model, string $url, string $field): void
    {
        $this->make($model, $field);

        $this->getJson($url.'seo-item')->assertOk()->assertJsonPath('data.seo', [
            'title' => 'Plain title', 'description' => 'Plain description', 'image_url' => null, 'noindex' => false,
        ]);
        $this->getJson($url.'seo-item?locale=fr')->assertJsonPath('data.seo.title', 'Titre simple');
    }

    #[DataProvider('contentTypes')]
    public function test_detail_seo_override_per_locale_with_image_and_noindex(string $model, string $url, string $field): void
    {
        $this->make($model, $field, [
            'seo_title' => ['en' => 'Custom SEO title'],
            'seo_description' => ['en' => 'Custom SEO description', 'fr' => 'Description SEO'],
            'seo_image' => 'seo/card.jpg',
            'seo_noindex' => true,
        ]);

        $this->getJson($url.'seo-item')->assertOk()->assertJsonPath('data.seo', [
            'title' => 'Custom SEO title', 'description' => 'Custom SEO description',
            'image_url' => url('/storage/seo/card.jpg'), 'noindex' => true,
        ]);
        // fr: only the description is overridden; the title falls back to the content's French title.
        $this->getJson($url.'seo-item?locale=fr')
            ->assertJsonPath('data.seo.title', 'Titre simple')
            ->assertJsonPath('data.seo.description', 'Description SEO');
    }

    public function test_description_is_never_empty_and_is_trimmed(): void
    {
        $this->make(Post::class, 'excerpt', ['excerpt' => ['en' => ''], 'body' => ['en' => '<p>'.str_repeat('word ', 100).'</p>']]);

        $description = $this->getJson('/api/v1/posts/seo-item')->json('data.seo.description');
        $this->assertNotSame('', $description);
        $this->assertLessThanOrEqual(170, mb_strlen($description));
    }

    public function test_seo_endpoint_is_empty_object_when_nothing_filled(): void
    {
        $this->assertSame(7, PageSeo::count());
        $response = $this->getJson('/api/v1/seo')->assertOk();
        $this->assertSame('{"data":{}}', $response->getContent());
        $this->assertStringContainsString('public', $response->headers->get('Cache-Control'));
    }

    public function test_seo_endpoint_returns_only_filled_pages_for_exact_locale(): void
    {
        PageSeo::where('page', 'home')->first()->update(['title' => ['en' => 'Home EN', 'fr' => 'Accueil'], 'description' => ['en' => 'Desc EN']]);
        PageSeo::where('page', 'about')->first()->update(['title' => ['en' => 'About EN']]);
        PageSeo::where('page', 'blog')->first()->update(['noindex' => true, 'image' => 'seo/blog.jpg']);

        $this->getJson('/api/v1/seo')->assertOk()->assertExactJson(['data' => [
            'home' => ['title' => 'Home EN', 'description' => 'Desc EN', 'image_url' => null, 'noindex' => false],
            'about' => ['title' => 'About EN', 'description' => null, 'image_url' => null, 'noindex' => false],
            'blog' => ['title' => null, 'description' => null, 'image_url' => url('/storage/seo/blog.jpg'), 'noindex' => true],
        ]]);

        // fr: only home has a French value; no fallback to English. blog still has image/noindex.
        $this->getJson('/api/v1/seo?locale=fr')->assertExactJson(['data' => [
            'home' => ['title' => 'Accueil', 'description' => null, 'image_url' => null, 'noindex' => false],
            'blog' => ['title' => null, 'description' => null, 'image_url' => url('/storage/seo/blog.jpg'), 'noindex' => true],
        ]]);
        $this->getJson('/api/v1/seo?locale=ja')->assertJsonMissingPath('data.home')->assertJsonMissingPath('data.about');
    }

    public function test_page_seo_admin_renders_validates_and_revalidates(): void
    {
        config(['portfolio.frontend_url' => 'http://front.test', 'portfolio.revalidate_secret' => 's3cret']);
        Http::fake(['front.test/*' => Http::response(['revalidated' => true])]);
        $this->actingAs(User::factory()->create());
        $home = PageSeo::where('page', 'home')->first();

        $this->get('/admin/page-seos')->assertOk()->assertSee('Home')->assertSee('Contact');
        $this->get('/admin/page-seos/'.$home->id.'/edit')->assertOk();
        $this->get('/admin/page-seos/create')->assertNotFound();
        Livewire::test(ListPageSeos::class)->assertCanSeeTableRecords(PageSeo::all());

        Livewire::test(EditPageSeo::class, ['record' => $home->getRouteKey()])
            ->fillForm(['title' => ['en' => str_repeat('a', 71)], 'description' => ['en' => str_repeat('b', 171)]])
            ->call('save')
            ->assertHasFormErrors(['title.en' => 'max', 'description.en' => 'max']);

        Livewire::test(EditPageSeo::class, ['record' => $home->getRouteKey()])
            ->fillForm(['title' => ['en' => 'Hello', 'fr' => ''], 'description' => ['en' => 'World'], 'noindex' => true])
            ->call('save')->assertHasNoFormErrors();

        $home->refresh();
        $this->assertSame(['en' => 'Hello'], $home->title);
        $this->assertTrue($home->noindex);
        Http::assertSent(fn (Request $r) => $r->url() === 'http://front.test/api/revalidate' && $r->data() === ['tags' => ['seo']]);
    }

    #[DataProvider('contentTypes')]
    public function test_content_admin_saves_seo_validates_and_keeps_revalidation_tags(string $model, string $url, string $field, string $page): void
    {
        config(['portfolio.frontend_url' => 'http://front.test', 'portfolio.revalidate_secret' => 's3cret']);
        Http::fake(['front.test/*' => Http::response(['revalidated' => true])]);
        $this->actingAs(User::factory()->create());
        $record = $this->make($model, $field);

        Livewire::test($page, ['record' => $record->getRouteKey()])
            ->assertSee('SEO')
            ->fillForm(['seo_title' => ['en' => str_repeat('a', 71)]])
            ->call('save')->assertHasFormErrors(['seo_title.en' => 'max']);
        Livewire::test($page, ['record' => $record->getRouteKey()])
            ->fillForm(['seo_description' => ['en' => str_repeat('b', 171)]])
            ->call('save')->assertHasFormErrors(['seo_description.en' => 'max']);

        Livewire::test($page, ['record' => $record->getRouteKey()])
            ->fillForm(['seo_title' => ['en' => 'Admin SEO'], 'seo_description' => ['en' => 'Admin desc'], 'seo_noindex' => true])
            ->call('save')->assertHasNoFormErrors();

        $record->refresh();
        $this->assertSame('Admin SEO', $record->seo_title['en']);
        $this->assertTrue($record->seo_noindex);
        $this->getJson($url.'seo-item')->assertJsonPath('data.seo.title', 'Admin SEO')->assertJsonPath('data.seo.noindex', true);
        Http::assertSent(fn (Request $r) => $r->url() === 'http://front.test/api/revalidate'
            && in_array($record->slug === 'seo-item' ? ($model === Post::class ? 'post:seo-item' : ($model === Project::class ? 'project:seo-item' : 'research:seo-item')) : '', $r->data()['tags'], true));
    }

    public function test_noindex_content_and_pages_are_left_out_of_the_sitemap_and_flagged_in_post_summaries(): void
    {
        $hiddenPost = Post::factory()->create(['status' => 'published', 'published_at' => now()->subDay(), 'seo_noindex' => true]);
        $shownPost = Post::factory()->create(['status' => 'published', 'published_at' => now()->subDay()]);
        $hiddenProject = Project::factory()->create(['is_published' => true, 'seo_noindex' => true]);
        PageSeo::query()->updateOrCreate(['page' => 'now'], ['noindex' => true]);

        $entries = collect($this->getJson('/api/v1/sitemap')->assertOk()->json('data'));
        $slugs = $entries->pluck('slug')->filter()->all();
        $this->assertContains($shownPost->slug, $slugs);
        $this->assertNotContains($hiddenPost->slug, $slugs);
        $this->assertNotContains($hiddenProject->slug, $slugs);
        $this->assertFalse($entries->where('type', 'static')->pluck('path')->contains('now'));
        $this->assertTrue($entries->where('type', 'static')->pluck('path')->contains('about'));

        $list = collect($this->getJson('/api/v1/posts')->assertOk()->json('data'));
        $this->assertTrue((bool) $list->firstWhere('slug', $hiddenPost->slug)['noindex']);
        $this->assertFalse((bool) $list->firstWhere('slug', $shownPost->slug)['noindex']);
    }
}
