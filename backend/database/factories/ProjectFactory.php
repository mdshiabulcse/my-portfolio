<?php

namespace Database\Factories;

use App\Models\Project;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Project> */
class ProjectFactory extends Factory
{
    public function definition(): array
    {
        return [
            'title' => ['en' => fake()->unique()->sentence(3)],
            'summary' => ['en' => fake()->sentence()],
            'status' => 'growing',
            'scene' => 'paddy',
            'year' => 2024,
            'tags' => ['Laravel'],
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
