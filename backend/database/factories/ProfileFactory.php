<?php

namespace Database\Factories;

use App\Models\Profile;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Profile> */
class ProfileFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name' => 'Md. Shiabul Islam',
            'headline' => ['en' => 'Software Engineer'],
            'tagline' => ['en' => 'I grow reliable web platforms'],
            'summary' => ['en' => fake()->paragraph()],
            'email' => fake()->safeEmail(),
            'years_experience' => 6,
        ];
    }
}
