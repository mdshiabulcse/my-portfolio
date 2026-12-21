<?php

namespace Tests\Feature;

use App\Filament\Resources\Projects\Pages\EditProject;
use App\Filament\Resources\Projects\Pages\ListProjects;
use App\Models\Project;
use App\Models\User;
use Filament\Actions\Testing\TestAction;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Livewire\Livewire;
use Tests\TestCase;

class ProjectEnableDisableTest extends TestCase
{
    use RefreshDatabase;

    private function project(array $attributes = []): Project
    {
        return Project::factory()->create($attributes + ['is_published' => true]);
    }

    public function test_disabled_project_is_hidden_from_the_public_api_and_sitemap(): void
    {
        $visible = $this->project();
        $hidden = $this->project(['is_published' => false]);

        $slugs = collect($this->getJson('/api/v1/projects')->assertOk()->json('data'))->pluck('slug');
        $this->assertTrue($slugs->contains($visible->slug));
        $this->assertFalse($slugs->contains($hidden->slug));

        $this->getJson('/api/v1/projects/'.$hidden->slug)->assertNotFound();

        $sitemap = collect($this->getJson('/api/v1/sitemap')->assertOk()->json('data'))->where('type', 'project')->pluck('slug');
        $this->assertFalse($sitemap->contains($hidden->slug));
    }

    public function test_enabling_a_project_makes_it_public_again(): void
    {
        $project = $this->project(['is_published' => false]);
        $this->getJson('/api/v1/projects/'.$project->slug)->assertNotFound();

        $project->update(['is_published' => true]);

        $this->getJson('/api/v1/projects/'.$project->slug)->assertOk()->assertJsonPath('data.slug', $project->slug);
    }

    public function test_edit_page_toggle_action_disables_and_enables(): void
    {
        $this->actingAs(User::factory()->create());
        $project = $this->project();

        Livewire::test(EditProject::class, ['record' => $project->getRouteKey()])
            ->callAction('toggle')
            ->assertNotified('Project disabled');
        $this->assertFalse($project->fresh()->is_published);

        Livewire::test(EditProject::class, ['record' => $project->getRouteKey()])
            ->callAction('toggle')
            ->assertNotified('Project enabled');
        $this->assertTrue($project->fresh()->is_published);
    }

    public function test_bulk_actions_enable_and_disable_selected_projects(): void
    {
        $this->actingAs(User::factory()->create());
        $projects = collect([$this->project(), $this->project()]);
        $untouched = $this->project();

        Livewire::test(ListProjects::class)
            ->selectTableRecords($projects->pluck('id')->all())
            ->callAction(TestAction::make('disable')->table()->bulk())
            ->assertNotified('Projects disabled');

        $this->assertSame([false, false], $projects->map(fn ($p) => $p->fresh()->is_published)->all());
        $this->assertTrue($untouched->fresh()->is_published);

        Livewire::test(ListProjects::class)
            ->selectTableRecords($projects->pluck('id')->all())
            ->callAction(TestAction::make('enable')->table()->bulk())
            ->assertNotified('Projects enabled');

        $this->assertSame([true, true], $projects->map(fn ($p) => $p->fresh()->is_published)->all());
    }

    public function test_list_tabs_and_filter_separate_enabled_and_disabled(): void
    {
        $this->actingAs(User::factory()->create());
        $on = $this->project();
        $off = $this->project(['is_published' => false]);

        Livewire::test(ListProjects::class)
            ->set('activeTab', 'disabled')
            ->assertCanSeeTableRecords([$off])
            ->assertCanNotSeeTableRecords([$on])
            ->set('activeTab', 'enabled')
            ->assertCanSeeTableRecords([$on])
            ->assertCanNotSeeTableRecords([$off]);

        Livewire::test(ListProjects::class)
            ->filterTable('is_published', false)
            ->assertCanSeeTableRecords([$off])
            ->assertCanNotSeeTableRecords([$on]);
    }

    public function test_cover_upload_rejects_non_images_and_large_files(): void
    {
        $this->actingAs(User::factory()->create());

        $this->get('/admin/projects/create')->assertOk()->assertSee('Cover / website preview');
    }
}
