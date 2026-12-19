<?php

namespace Database\Factories;

use App\Models\Experience;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Experience> */
class ExperienceFactory extends Factory
{
    public function definition(): array
    {
        return [
            'company' => fake()->company(),
            'role' => ['en' => fake()->jobTitle()],
            'start' => '2021-08',
            'description' => ['en' => fake()->sentence()],
        ];
    }
}
