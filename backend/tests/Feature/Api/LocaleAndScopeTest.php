<?php

namespace Tests\Feature\Api;

use App\Models\Post;
use App\Models\Project;
use App\Models\ResearchNote;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LocaleAndScopeTest extends TestCase
{
    use RefreshDatabase;

    public function test_translated_locale_is_returned_without_fallback(): void
    {
        Post::factory()->create(['slug' => 'hello', 'title' => ['en' => 'Hello', 'bn' => 'ওহে']]);

        $this->getJson('/api/v1/posts/hello?locale=bn')
            ->assertOk()
            ->assertJsonPath('data.title', 'ওহে')
            ->assertJsonPath('data.locales', ['en', 'bn'])
            ->assertJsonPath('data.is_fallback', false);
    }

    public function test_missing_translation_falls_back_to_english_and_flags_it(): void
    {
        Post::factory()->create(['slug' => 'hello', 'title' => ['en' => 'Hello', 'bn' => 'ওহে', 'fr' => '']]);

        $this->getJson('/api/v1/posts/hello?locale=fr')
            ->assertOk()
            ->assertJsonPath('data.title', 'Hello')
            ->assertJsonPath('data.locales', ['en', 'bn'])
            ->assertJsonPath('data.is_fallback', true);
    }

    public function test_x_locale_header_is_used_and_query_wins(): void
    {
        Post::factory()->create(['slug' => 'hello', 'title' => ['en' => 'Hello', 'bn' => 'ওহে', 'ja' => 'こんにちは']]);

        $this->getJson('/api/v1/posts/hello', ['X-Locale' => 'ja'])->assertJsonPath('data.title', 'こんにちは');
        $this->getJson('/api/v1/posts/hello?locale=bn', ['X-Locale' => 'ja'])->assertJsonPath('data.title', 'ওহে');
    }

    public function test_unsupported_locale_defaults_to_english(): void
    {
        Post::factory()->create(['slug' => 'hello', 'title' => ['en' => 'Hello']]);

        $this->getJson('/api/v1/posts/hello?locale=xx')
            ->assertOk()
            ->assertJsonPath('data.title', 'Hello')
            ->assertJsonPath('data.is_fallback', false);
    }

    public function test_published_scope_hides_drafts_and_future_items(): void
    {
        Post::factory()->create(['slug' => 'live']);
        Post::factory()->draft()->create(['slug' => 'draft']);
        Post::factory()->scheduled()->create(['slug' => 'future']);
        Project::factory()->create(['slug' => 'p-live']);
        Project::factory()->draft()->create(['slug' => 'p-draft']);
        Project::factory()->scheduled()->create(['slug' => 'p-future']);
        ResearchNote::factory()->create(['slug' => 'r-live']);
        ResearchNote::factory()->draft()->create(['slug' => 'r-draft']);

        $this->assertSame(['live'], Post::published()->pluck('slug')->all());
        $this->assertSame(['p-live'], Project::published()->pluck('slug')->all());
        $this->assertSame(['r-live'], ResearchNote::published()->pluck('slug')->all());

        $this->getJson('/api/v1/posts/draft')->assertNotFound();
        $this->getJson('/api/v1/posts/future')->assertNotFound();
        $this->getJson('/api/v1/projects/p-draft')->assertNotFound();
        $this->getJson('/api/v1/research/r-draft')->assertNotFound();
        $this->getJson('/api/v1/posts')->assertJsonCount(1, 'data');
    }

    public function test_publishing_without_a_date_stamps_published_at(): void
    {
        $post = Post::factory()->create(['published_at' => null]);

        $this->assertNotNull($post->fresh()->published_at);
        $this->assertTrue(Post::published()->whereKey($post->id)->exists());
    }

    public function test_slug_is_generated_from_english_title_and_unique(): void
    {
        $a = Post::factory()->create(['slug' => null, 'title' => ['en' => 'Same Title']]);
        $b = Post::factory()->create(['slug' => null, 'title' => ['en' => 'Same Title']]);

        $this->assertSame('same-title', $a->slug);
        $this->assertSame('same-title-2', $b->slug);
    }
}
