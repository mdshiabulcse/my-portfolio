<?php

namespace Tests\Feature;

use App\Filament\Resources\Messages\Pages\ManageMessages;
use App\Filament\Resources\Posts\Pages\CreatePost;
use App\Filament\Resources\Posts\Pages\EditPost;
use App\Models\Message;
use App\Models\Post;
use App\Models\Profile;
use App\Models\Project;
use App\Models\ResearchNote;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Filament\Actions\Testing\TestAction;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Livewire\Livewire;
use Tests\TestCase;

class AdminPanelTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_requires_login(): void
    {
        $this->get('/admin')->assertRedirect('/admin/login');
        $this->get('/admin/login')->assertOk();
    }

    public function test_every_admin_page_renders_for_an_authenticated_user(): void
    {
        $this->seed(DatabaseSeeder::class);
        $this->actingAs(User::factory()->create());

        $paths = ['/admin', '/admin/projects', '/admin/projects/create', '/admin/posts', '/admin/posts/create',
            '/admin/research-notes', '/admin/research-notes/create', '/admin/categories', '/admin/experiences', '/admin/skill-groups',
            '/admin/education', '/admin/certifications', '/admin/languages', '/admin/testimonials', '/admin/now-items',
            '/admin/timeline-entries', '/admin/messages',
            '/admin/projects/'.Project::first()->id.'/edit', '/admin/posts/'.Post::first()->id.'/edit',
            '/admin/research-notes/'.ResearchNote::first()->id.'/edit'];

        foreach ($paths as $path) {
            $this->get($path)->assertOk();
        }

        $this->get('/admin/profiles')->assertRedirect('/admin/profiles/'.Profile::first()->id.'/edit');
        $this->get('/admin/profiles/'.Profile::first()->id.'/edit')->assertOk();
    }

    public function test_post_form_has_locale_tabs_and_requires_english(): void
    {
        $this->actingAs(User::factory()->create());

        Livewire::test(CreatePost::class)
            ->fillForm(['title' => ['en' => '', 'bn' => 'শিরোনাম'], 'status' => 'draft', 'scene' => 'river'])
            ->call('create')
            ->assertHasFormErrors(['title.en' => 'required']);

        Livewire::test(CreatePost::class)
            ->fillForm(['title' => ['en' => 'Hello World'], 'status' => 'published', 'scene' => 'river'])
            ->call('create')
            ->assertHasNoFormErrors();

        $post = Post::firstWhere('slug', 'hello-world');
        $this->assertNotNull($post);
        $this->assertNotNull($post->published_at);
    }

    public function test_post_can_be_edited_with_other_locales(): void
    {
        $this->actingAs(User::factory()->create());
        $post = Post::factory()->create();

        Livewire::test(EditPost::class, ['record' => $post->getRouteKey()])
            ->fillForm(['title' => ['en' => 'New', 'ja' => '新しい']])
            ->call('save')
            ->assertHasNoFormErrors();

        $this->assertSame('新しい', $post->fresh()->title['ja']);
    }

    public function test_messages_can_be_marked_read(): void
    {
        $this->actingAs(User::factory()->create());
        $message = Message::factory()->create();

        Livewire::test(ManageMessages::class)
            ->assertCanSeeTableRecords([$message])
            ->callAction(TestAction::make('markRead')->table($message));

        $this->assertNotNull($message->fresh()->read_at);
    }
}
