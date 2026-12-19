<?php

namespace Database\Factories;

use App\Models\Education;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Education> */
class EducationFactory extends Factory
{
    public function definition(): array
    {
        return [
            'degree' => ['en' => 'B.Sc. in CSE'],
            'institution' => fake()->company(),
            'period' => '2022 - 2025',
        ];
    }
}
