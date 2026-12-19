<?php

namespace Database\Factories;

use App\Models\TimelineEntry;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<TimelineEntry> */
class TimelineEntryFactory extends Factory
{
    public function definition(): array
    {
        return [
            'date' => fake()->date(),
            'title' => ['en' => fake()->sentence(4)],
            'description' => ['en' => fake()->sentence()],
        ];
    }
}
