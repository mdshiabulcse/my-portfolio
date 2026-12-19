<?php

namespace Database\Factories;

use App\Models\Certification;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Certification> */
class CertificationFactory extends Factory
{
    public function definition(): array
    {
        return [
            'title' => ['en' => fake()->sentence(3)],
            'issuer' => fake()->company(),
        ];
    }
}
