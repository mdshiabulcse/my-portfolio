<?php

namespace Database\Factories;

use App\Models\NowItem;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<NowItem> */
class NowItemFactory extends Factory
{
    public function definition(): array
    {
        return [
            'type' => 'building',
            'text' => ['en' => fake()->sentence(3)],
        ];
    }
}
