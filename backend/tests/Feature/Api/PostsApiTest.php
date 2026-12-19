<?php

namespace Tests\Feature\Api;

use App\Models\Category;
use App\Models\Post;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class PostsApiTest extends TestCase
{
    use RefreshDatabase;

    private const SUMMARY = ['slug', 'title', 'excerpt', 'category', 'published_at', 'reading_minutes', 'scene', 'cover_url', 'featured', 'locales', 'is_fallback', 'updated_at'];

    public function test_list_shape_and_pagination_meta(): void
    {
        Post::factory()->count(5)->create();

        $this->getJson('/api/v1/posts?per_page=2&page=2')
            ->assertOk()
            ->assertJsonStructure(['data' => ['*' => self::SUMMARY], 'meta' => ['current_page', 'last_page', 'per_page', 'total']])
            ->assertJsonPath('meta.current_page', 2)
            ->assertJsonPath('meta.last_page', 3)
            ->assertJsonPath('meta.per_page', 2)
            ->assertJsonPath('meta.total', 5)
            ->assertJsonCount(2, 'data');
    }

    public function test_newest_first_ordering(): void
    {
        Post::factory()->create(['slug' => 'old', 'published_at' => now()->subDays(10)]);
        Post::factory()->create(['slug' => 'new', 'published_at' => now()->subDay()]);

        $this->getJson('/api/v1/posts')->assertJsonPath('data.0.slug', 'new');
    }

    public function test_category_filter(): void
    {
        $laravel = Category::factory()->create(['type' => 'post', 'slug' => 'laravel', 'name' => ['en' => 'Laravel']]);
        $devops = Category::factory()->create(['type' => 'post', 'slug' => 'devops', 'name' => ['en' => 'DevOps']]);
        Post::factory()->create(['slug' => 'a', 'category_id' => $laravel->id]);
        Post::factory()->create(['slug' => 'b', 'category_id' => $devops->id]);

        $this->getJson('/api/v1/posts?category=devops')
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', 'b')
            ->assertJsonPath('data.0.category', ['slug' => 'devops', 'name' => 'DevOps']);
    }

    public function test_search_matches_title_and_excerpt_in_locale_and_english_case_insensitively(): void
    {
        Post::factory()->create(['slug' => 'nginx', 'title' => ['en' => 'Nginx tuning'], 'excerpt' => ['en' => 'x']]);
        Post::factory()->create(['slug' => 'excerpt-hit', 'title' => ['en' => 'Other'], 'excerpt' => ['en' => 'About NGINX caching']]);
        Post::factory()->create(['slug' => 'bn-hit', 'title' => ['en' => 'Third', 'bn' => 'সার্ভার গাইড'], 'excerpt' => ['en' => 'y']]);
        Post::factory()->create(['slug' => 'none', 'title' => ['en' => 'Unrelated'], 'excerpt' => ['en' => 'z']]);

        $slugs = fn ($r) => collect($r->json('data'))->pluck('slug')->sort()->values()->all();

        $this->assertSame(['excerpt-hit', 'nginx'], $slugs($this->getJson('/api/v1/posts?q=nginx')));
        $this->assertSame(['bn-hit'], $slugs($this->getJson('/api/v1/posts?q='.urlencode('সার্ভার').'&locale=bn')));
        // English is searched in addition to the requested locale
        $this->assertSame(['excerpt-hit', 'nginx'], $slugs($this->getJson('/api/v1/posts?q=nginx&locale=bn')));
        // LIKE wildcards are escaped
        $this->assertSame([], $slugs($this->getJson('/api/v1/posts?q=%25')));
    }

    public function test_detail_shape_toc_related_and_seo(): void
    {
        $cat = Category::factory()->create(['type' => 'post', 'slug' => 'laravel', 'name' => ['en' => 'Laravel']]);
        $other = Category::factory()->create(['type' => 'post', 'slug' => 'other', 'name' => ['en' => 'Other']]);
        Post::factory()->create([
            'slug' => 'main', 'category_id' => $cat->id, 'excerpt' => ['en' => 'Short excerpt'],
            'body' => ['en' => '<h2>First</h2><p>Text</p><h3>Sub</h3><p>More</p><script>alert(1)</script>'],
        ]);
        Post::factory()->create(['slug' => 'newer-other', 'category_id' => $other->id, 'published_at' => now()->subHour()]);
        Post::factory()->create(['slug' => 'same-cat', 'category_id' => $cat->id, 'published_at' => now()->subDays(30)]);
        Post::factory()->draft()->create(['slug' => 'hidden', 'category_id' => $cat->id]);

        $response = $this->getJson('/api/v1/posts/main')
            ->assertOk()
            ->assertJsonStructure(['data' => [...self::SUMMARY, 'body_html', 'toc', 'seo' => ['title', 'description'], 'author' => ['name'], 'related']])
            ->assertJsonPath('data.seo.description', 'Short excerpt')
            ->assertJsonPath('data.toc', [['id' => 'first', 'text' => 'First', 'level' => 2], ['id' => 'sub', 'text' => 'Sub', 'level' => 3]]);

        $this->assertStringContainsString('<h2 id="first">First</h2>', $response->json('data.body_html'));
        $this->assertStringNotContainsString('script', $response->json('data.body_html'));
        // same category first, drafts excluded, never itself
        $this->assertSame(['same-cat', 'newer-other'], collect($response->json('data.related'))->pluck('slug')->all());
    }

    public function test_list_endpoint_does_not_run_n_plus_one_queries(): void
    {
        $cat = Category::factory()->create(['type' => 'post']);
        Post::factory()->count(3)->create(['category_id' => $cat->id]);
        DB::enableQueryLog();
        $this->getJson('/api/v1/posts')->assertOk();
        $few = count(DB::getQueryLog());

        Post::factory()->count(6)->create(['category_id' => $cat->id]);
        DB::flushQueryLog();
        $this->getJson('/api/v1/posts')->assertOk();

        $this->assertSame($few, count(DB::getQueryLog()));
    }

    public function test_reading_minutes_handles_non_latin_text(): void
    {
        Post::factory()->create(['slug' => 'cjk', 'body' => ['en' => '<p>'.str_repeat('日本語', 500).'</p>']]);
        Post::factory()->create(['slug' => 'short', 'body' => ['en' => '<p>Hi there</p>']]);

        $this->getJson('/api/v1/posts/cjk')->assertJsonPath('data.reading_minutes', 4);
        $this->getJson('/api/v1/posts/short')->assertJsonPath('data.reading_minutes', 1);
    }
}
