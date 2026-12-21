<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Artisan;

/**
 * All seeders are idempotent: existing rows (matched by slug / natural key) are left untouched,
 * so re-running never overwrites edits made in the admin panel.
 *
 * NOTE: all content seeded here is SAMPLE/starter copy - edit it in the admin panel.
 */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Do not hit the frontend revalidation webhook for every seeded row.
        config(['portfolio.revalidate_enabled' => false]);

        $this->call([
            AdminUserSeeder::class,
            ProfileSeeder::class,
            CategorySeeder::class,
            PostSeeder::class,
            ProjectSeeder::class,
            ResearchSeeder::class,
            NowSeeder::class,
        ]);

        if (is_dir((string) config('portfolio.messages_path'))) {
            Artisan::call('site-texts:import');
        }
    }
}
