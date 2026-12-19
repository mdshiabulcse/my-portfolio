<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * DEV ONLY: creates the admin user from ADMIN_* env vars (default admin@example.test / password).
 * CHANGE THE PASSWORD (or skip this seeder) in any shared or production environment.
 */
class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $cfg = config('portfolio.admin');

        User::query()->firstOrCreate(
            ['email' => $cfg['email']],
            ['name' => $cfg['name'], 'password' => $cfg['password']],
        );
    }
}
