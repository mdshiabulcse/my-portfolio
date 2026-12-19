<?php

namespace Tests\Feature\Api;

use App\Jobs\RevalidateFrontend;
use App\Mail\ContactMessageMail;
use App\Models\Category;
use App\Models\Message;
use App\Models\NowItem;
use App\Models\Post;
use App\Models\Profile;
use App\Models\Project;
use App\Models\ResearchNote;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Queue;
use Tests\TestCase;

class ContactAndRevalidationTest extends TestCase
{
    use RefreshDatabase;

    private function payload(array $override = []): array
    {
        return array_merge(['name' => 'Jane', 'email' => 'jane@example.test', 'message' => 'Hello, I would like to talk.', 'website' => ''], $override);
    }

    public function test_contact_stores_message_and_returns_201(): void
    {
        $this->postJson('/api/v1/contact', $this->payload())
            ->assertCreated()
            ->assertExactJson(['message' => "Thanks! I'll reply within 24 hours."]);

        $this->assertDatabaseHas('messages', ['name' => 'Jane', 'email' => 'jane@example.test', 'read_at' => null]);
    }

    public function test_contact_validation(): void
    {
        $this->postJson('/api/v1/contact', [])->assertStatus(422)->assertJsonValidationErrors(['name', 'email', 'message']);
        $this->postJson('/api/v1/contact', $this->payload(['name' => 'J']))->assertJsonValidationErrors('name');
        $this->postJson('/api/v1/contact', $this->payload(['email' => 'nope']))->assertJsonValidationErrors('email');
        $this->postJson('/api/v1/contact', $this->payload(['message' => 'short']))->assertJsonValidationErrors('message');
        $this->postJson('/api/v1/contact', $this->payload(['message' => str_repeat('a', 3001)]))->assertJsonValidationErrors('message');
        $this->assertDatabaseCount('messages', 0);
    }

    public function test_honeypot_is_accepted_silently_but_not_stored_or_mailed(): void
    {
        config(['portfolio.contact_mail_to' => 'owner@example.test']);
        Mail::fake();

        $this->postJson('/api/v1/contact', $this->payload(['website' => 'http://spam.test']))->assertCreated();

        $this->assertDatabaseCount('messages', 0);
        Mail::assertNothingSent();
    }

    public function test_mail_is_sent_only_when_configured(): void
    {
        Mail::fake();
        $this->postJson('/api/v1/contact', $this->payload())->assertCreated();
        Mail::assertNothingSent();

        config(['portfolio.contact_mail_to' => 'owner@example.test']);
        $this->postJson('/api/v1/contact', $this->payload())->assertCreated();
        Mail::assertSent(ContactMessageMail::class, fn ($m) => $m->hasTo('owner@example.test') && $m->hasReplyTo('jane@example.test'));
    }

    public function test_mail_failure_does_not_lose_the_message(): void
    {
        config(['portfolio.contact_mail_to' => 'owner@example.test']);
        Mail::shouldReceive('to')->andThrow(new \RuntimeException('smtp down'));

        $this->postJson('/api/v1/contact', $this->payload())->assertCreated();
        $this->assertDatabaseCount('messages', 1);
    }

    public function test_contact_is_throttled_to_five_per_minute_per_ip(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/v1/contact', $this->payload())->assertCreated();
        }

        $this->postJson('/api/v1/contact', $this->payload())->assertStatus(429);
        $this->assertSame(5, Message::count());
    }

    public function test_saving_content_dispatches_revalidation_with_expected_tags(): void
    {
        Queue::fake();

        Post::factory()->create(['slug' => 'my-post']);

        Queue::assertPushed(RevalidateFrontend::class, function ($job) {
            return in_array('posts', $job->tags, true)
                && in_array('post:my-post', $job->tags, true)
                && in_array('sitemap', $job->tags, true);
        });
    }

    public function test_tag_sets_for_each_model(): void
    {
        Queue::fake();

        Project::factory()->create(['slug' => 'proj']);
        ResearchNote::factory()->create(['slug' => 'note']);
        NowItem::factory()->create();
        Category::factory()->create();
        Profile::factory()->create();

        $tags = fn () => Queue::pushed(RevalidateFrontend::class)->flatMap(fn ($j) => $j->tags)->unique()->values()->all();

        foreach (['projects', 'project:proj', 'research', 'research:note', 'now', 'categories', 'profile', 'sitemap'] as $expected) {
            $this->assertContains($expected, $tags());
        }
    }

    public function test_slug_change_and_delete_also_revalidate(): void
    {
        $post = Post::factory()->create(['slug' => 'old-slug']);
        Queue::fake();

        $post->update(['slug' => 'new-slug']);
        Queue::assertPushed(RevalidateFrontend::class, fn ($j) => in_array('post:old-slug', $j->tags) && in_array('post:new-slug', $j->tags));

        $post->delete();
        Queue::assertPushed(RevalidateFrontend::class, fn ($j) => in_array('post:new-slug', $j->tags));
    }

    public function test_job_posts_to_frontend_with_bearer_secret(): void
    {
        config(['portfolio.frontend_url' => 'http://front.test', 'portfolio.revalidate_secret' => 's3cret']);
        Http::fake(['front.test/*' => Http::response(['revalidated' => true])]);

        (new RevalidateFrontend(['posts', 'posts', 'post:x']))->handle();

        Http::assertSent(function (Request $r) {
            return $r->url() === 'http://front.test/api/revalidate'
                && $r->hasHeader('Authorization', 'Bearer s3cret')
                && $r->data() === ['tags' => ['posts', 'post:x']];
        });
    }

    public function test_job_tolerates_failures_and_exceptions(): void
    {
        config(['portfolio.frontend_url' => 'http://front.test', 'portfolio.revalidate_secret' => 's3cret']);

        Http::fake(['front.test/*' => Http::response('boom', 500)]);
        (new RevalidateFrontend(['posts']))->handle();

        Http::fake(['front.test/*' => fn () => throw new ConnectionException('refused')]);
        (new RevalidateFrontend(['posts']))->handle();

        $this->addToAssertionCount(1); // reached here without throwing
    }

    public function test_admin_save_succeeds_when_frontend_is_down(): void
    {
        config(['portfolio.frontend_url' => 'http://front.test', 'portfolio.revalidate_secret' => 's3cret']);
        Http::fake(['front.test/*' => fn () => throw new ConnectionException('refused')]);

        $post = Post::factory()->create(['slug' => 'resilient']);

        $this->assertDatabaseHas('posts', ['id' => $post->id]);
    }

    public function test_job_is_a_noop_when_not_configured(): void
    {
        Http::fake();

        config(['portfolio.frontend_url' => '', 'portfolio.revalidate_secret' => 'x']);
        (new RevalidateFrontend(['posts']))->handle();
        config(['portfolio.frontend_url' => 'http://front.test', 'portfolio.revalidate_secret' => null]);
        (new RevalidateFrontend(['posts']))->handle();
        config(['portfolio.revalidate_secret' => 'x', 'portfolio.revalidate_enabled' => false]);
        (new RevalidateFrontend(['posts']))->handle();

        Http::assertNothingSent();
    }
}
