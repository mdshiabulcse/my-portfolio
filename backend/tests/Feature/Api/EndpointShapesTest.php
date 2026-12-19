<?php

namespace Tests\Feature\Api;

use App\Models\Category;
use App\Models\Certification;
use App\Models\Education;
use App\Models\Experience;
use App\Models\Language;
use App\Models\NowItem;
use App\Models\Post;
use App\Models\Profile;
use App\Models\Project;
use App\Models\ResearchNote;
use App\Models\SkillGroup;
use App\Models\Testimonial;
use App\Models\TimelineEntry;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class EndpointShapesTest extends TestCase
{
    use RefreshDatabase;

    private const PROJECT = ['slug', 'title', 'summary', 'status', 'category', 'tags', 'scene', 'cover_url', 'year', 'featured', 'locales', 'is_fallback', 'updated_at'];

    public function test_health(): void
    {
        $this->getJson('/api/v1/health')->assertOk()->assertExactJson(['status' => 'ok']);
    }

    public function test_public_get_endpoints_send_cache_headers(): void
    {
        $response = $this->getJson('/api/v1/projects')->assertOk();
        $this->assertStringContainsString('public', $response->headers->get('Cache-Control'));
        $this->assertStringContainsString('max-age=60', $response->headers->get('Cache-Control'));
    }

    public function test_unknown_slug_is_json_404(): void
    {
        $this->getJson('/api/v1/projects/nope')->assertNotFound()->assertJsonStructure(['message']);
    }

    public function test_profile_shape(): void
    {
        Profile::factory()->create([
            'location' => 'Dhaka', 'socials' => [['type' => 'github', 'label' => 'GitHub', 'url' => 'https://github.com/x']],
            'stats' => [['value' => '6+', 'label' => ['en' => 'Years', 'bn' => 'বছর']]],
            'facts' => [['value' => '30%', 'label' => ['en' => 'less manual work']]],
            'story' => ['en' => '<p>Hi</p><script>x()</script>'],
        ]);
        Experience::factory()->create();
        SkillGroup::factory()->create();
        Education::factory()->create();
        Certification::factory()->create();
        Language::factory()->create();
        Testimonial::factory()->create();
        Project::factory()->create();
        Post::factory()->create();
        ResearchNote::factory()->create();

        $this->getJson('/api/v1/profile?locale=bn')
            ->assertOk()
            ->assertJsonStructure(['data' => [
                'name', 'headline', 'tagline', 'tagline_secondary', 'intro', 'summary', 'story', 'location', 'email', 'avatar_url', 'cv_url',
                'available_for_work', 'years_experience', 'socials' => ['*' => ['type', 'label', 'url']],
                'stats' => ['*' => ['value', 'label']], 'facts' => ['*' => ['value', 'label']],
                'experiences' => ['*' => ['id', 'company', 'role', 'location', 'start', 'end', 'description']],
                'skills' => ['*' => ['group', 'items']], 'education' => ['*' => ['degree', 'institution', 'period']],
                'certifications' => ['*' => ['title', 'issuer', 'period']], 'languages' => ['*' => ['name', 'level']],
                'testimonials' => ['*' => ['id', 'name', 'role', 'quote']], 'counts' => ['projects', 'posts', 'research'],
                'locales', 'is_fallback', 'updated_at',
            ]])
            ->assertJsonPath('data.stats.0.label', 'বছর')
            ->assertJsonPath('data.facts.0.label', 'less manual work')
            ->assertJsonPath('data.story', '<p>Hi</p>')
            ->assertJsonPath('data.counts', ['projects' => 1, 'posts' => 1, 'research' => 1])
            ->assertJsonPath('data.is_fallback', true);
    }

    public function test_projects_list_filters_and_detail(): void
    {
        $health = Category::factory()->create(['type' => 'project', 'slug' => 'healthcare', 'name' => ['en' => 'Healthcare']]);
        $shop = Category::factory()->create(['type' => 'project', 'slug' => 'e-commerce', 'name' => ['en' => 'E-commerce']]);
        $post = Post::factory()->create(['slug' => 'related']);
        $a = Project::factory()->create([
            'slug' => 'a', 'category_id' => $health->id, 'featured' => true, 'sort_order' => 1, 'live_url' => 'https://a.test',
            'role' => ['en' => 'Dev'],
            'steps' => ['problem' => ['en' => 'P', 'bn' => 'পি'], 'approach' => ['en' => 'A'], 'result' => ['en' => 'R']],
            'metrics' => [['value' => '30%', 'label' => ['en' => 'less work']]],
            'body' => ['en' => '<p onclick="x()">Body</p>'],
        ]);
        $a->relatedPosts()->attach($post);
        Project::factory()->create(['slug' => 'b', 'category_id' => $shop->id, 'sort_order' => 0]);

        $this->getJson('/api/v1/projects')->assertOk()
            ->assertJsonStructure(['data' => ['*' => self::PROJECT]])
            ->assertJsonPath('data.0.slug', 'b');
        $this->getJson('/api/v1/projects?featured=1')->assertJsonCount(1, 'data')->assertJsonPath('data.0.slug', 'a');
        $this->getJson('/api/v1/projects?category=e-commerce')->assertJsonCount(1, 'data')->assertJsonPath('data.0.slug', 'b');
        $this->getJson('/api/v1/projects?limit=1')->assertJsonCount(1, 'data');

        $this->getJson('/api/v1/projects/a?locale=bn')->assertOk()
            ->assertJsonStructure(['data' => [...self::PROJECT, 'role', 'live_url', 'steps' => ['problem', 'approach', 'result'], 'metrics', 'body_html', 'gallery', 'related_posts' => ['*' => ['slug', 'title']]]])
            ->assertJsonPath('data.steps.problem', 'পি')
            ->assertJsonPath('data.steps.approach', 'A')
            ->assertJsonPath('data.metrics.0', ['value' => '30%', 'label' => 'less work'])
            ->assertJsonPath('data.body_html', '<p>Body</p>')
            ->assertJsonPath('data.related_posts.0.slug', 'related');
    }

    public function test_project_without_body_returns_null_body_html(): void
    {
        Project::factory()->create(['slug' => 'x']);
        $this->getJson('/api/v1/projects/x')->assertJsonPath('data.body_html', null)->assertJsonPath('data.gallery', []);
    }

    public function test_categories_counts_only_published_and_filters_by_type(): void
    {
        $post = Category::factory()->create(['type' => 'post', 'slug' => 'laravel', 'name' => ['en' => 'Laravel']]);
        $project = Category::factory()->create(['type' => 'project', 'slug' => 'healthcare', 'name' => ['en' => 'Healthcare']]);
        Post::factory()->count(2)->create(['category_id' => $post->id]);
        Post::factory()->draft()->create(['category_id' => $post->id]);
        Project::factory()->create(['category_id' => $project->id]);

        $this->getJson('/api/v1/categories?type=post')->assertOk()
            ->assertExactJson(['data' => [['slug' => 'laravel', 'name' => 'Laravel', 'count' => 2]]]);
        $this->getJson('/api/v1/categories?type=project')
            ->assertExactJson(['data' => [['slug' => 'healthcare', 'name' => 'Healthcare', 'count' => 1]]]);
        $this->getJson('/api/v1/categories?type=bogus')->assertStatus(422);
    }

    public function test_research_list_and_detail(): void
    {
        ResearchNote::factory()->create(['slug' => 'one', 'status' => 'casting', 'progress' => 60, 'body' => ['en' => '<h2>Why</h2><p>x</p>']]);
        ResearchNote::factory()->create(['slug' => 'two', 'status' => 'seed']);

        $this->getJson('/api/v1/research')->assertOk()->assertJsonCount(2, 'data')
            ->assertJsonStructure(['data' => ['*' => ['slug', 'title', 'summary', 'status', 'progress', 'tags', 'published_at', 'locales', 'is_fallback', 'updated_at']]]);
        $this->getJson('/api/v1/research?status=casting')->assertJsonCount(1, 'data')->assertJsonPath('data.0.slug', 'one');
        $this->getJson('/api/v1/research?status=bad')->assertStatus(422);
        $this->getJson('/api/v1/research/one')->assertOk()
            ->assertJsonStructure(['data' => ['slug', 'body_html', 'toc', 'seo' => ['title', 'description']]])
            ->assertJsonPath('data.toc.0.id', 'why');
    }

    public function test_now_endpoint(): void
    {
        NowItem::factory()->create(['type' => 'building', 'text' => ['en' => 'This portfolio', 'bn' => 'এই পোর্টফোলিও']]);
        TimelineEntry::factory()->create(['date' => '2026-09-01', 'title' => ['en' => 'Older']]);
        TimelineEntry::factory()->create(['date' => '2026-12-01', 'title' => ['en' => 'Newer']]);

        $this->getJson('/api/v1/now?locale=bn')->assertOk()
            ->assertJsonStructure(['data' => ['updated_at', 'items' => ['*' => ['type', 'text']], 'timeline' => ['*' => ['date', 'title', 'description']]]])
            ->assertJsonPath('data.items.0', ['type' => 'building', 'text' => 'এই পোর্টফোলিও'])
            ->assertJsonPath('data.timeline.0.title', 'Newer')
            ->assertJsonPath('data.timeline.0.date', '2026-12-01');
    }

    public function test_sitemap_lists_static_and_only_published_entries_with_locales(): void
    {
        Project::factory()->create(['slug' => 'pub', 'title' => ['en' => 'P', 'bn' => 'প']]);
        Project::factory()->draft()->create(['slug' => 'draft']);
        Post::factory()->create(['slug' => 'post-1']);
        Post::factory()->scheduled()->create(['slug' => 'future']);
        ResearchNote::factory()->create(['slug' => 'res-1']);

        $data = collect($this->getJson('/api/v1/sitemap')->assertOk()->json('data'));

        $static = $data->where('type', 'static');
        $this->assertSame(['', 'about', 'projects', 'blog', 'research', 'now', 'contact'], $static->pluck('path')->values()->all());
        $this->assertSame(['en', 'bn', 'fr', 'es', 'zh', 'ja'], $static->first()['locales']);

        $this->assertSame(['pub'], $data->where('type', 'project')->pluck('slug')->all());
        $this->assertSame(['en', 'bn'], $data->firstWhere('slug', 'pub')['locales']);
        $this->assertSame(['post-1'], $data->where('type', 'post')->pluck('slug')->all());
        $this->assertSame(['res-1'], $data->where('type', 'research')->pluck('slug')->all());
        $this->assertArrayHasKey('updated_at', $data->firstWhere('slug', 'post-1'));
    }

    public function test_empty_database_still_responds(): void
    {
        $this->getJson('/api/v1/profile')->assertOk();
        $this->getJson('/api/v1/now')->assertOk();
        $this->getJson('/api/v1/sitemap')->assertOk();
    }
}
