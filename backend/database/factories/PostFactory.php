<?php

namespace Database\Factories;

use App\Models\Post;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Post> */
class PostFactory extends Factory
{
    public function definition(): array
    {
        return [
            'title' => ['en' => fake()->unique()->sentence(4)],
            'excerpt' => ['en' => fake()->sentence()],
            'body' => ['en' => '<h2>Intro</h2><p>'.fake()->paragraph().'</p>'],
            'scene' => 'river',
            'status' => 'published',
            'published_at' => now()->subDay(),
        ];
    }

    public function draft(): static
    {
        return $this->state(['status' => 'draft']);
    }

    public function scheduled(): static
    {
        return $this->state(['published_at' => now()->addWeek()]);
    }
}
