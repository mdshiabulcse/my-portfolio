<?php

namespace Database\Factories;

use App\Models\ResearchNote;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<ResearchNote> */
class ResearchNoteFactory extends Factory
{
    public function definition(): array
    {
        return [
            'title' => ['en' => fake()->unique()->sentence(4)],
            'summary' => ['en' => fake()->sentence()],
            'body' => ['en' => '<h2>Notes</h2><p>'.fake()->paragraph().'</p>'],
            'status' => 'seed',
            'progress' => 10,
            'tags' => ['SEO'],
            'is_published' => true,
            'published_at' => now()->subDay(),
        ];
    }

    public function draft(): static
    {
        return $this->state(['is_published' => false]);
    }

    public function scheduled(): static
    {
        return $this->state(['published_at' => now()->addWeek()]);
    }
}
