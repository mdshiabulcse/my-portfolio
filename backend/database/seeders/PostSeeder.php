<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Post;
use Illuminate\Database\Seeder;

/** SAMPLE blog articles (bodies live in database/seeders/content/*.html) - replace with your own. */
class PostSeeder extends Seeder
{
    public function run(): void
    {
        $posts = [
            [
                'slug' => 'zero-downtime-deploys',
                'category' => 'laravel',
                'title' => ['en' => 'Zero-downtime deploys with GitHub Actions', 'bn' => 'GitHub Actions দিয়ে জিরো-ডাউনটাইম ডিপ্লয়'],
                'excerpt' => ['en' => 'Symlinked releases, an atomic switch and instant rollbacks for Laravel on Ubuntu and Nginx.', 'bn' => 'Ubuntu ও Nginx-এ Laravel-এর জন্য সিমলিংকড রিলিজ, অ্যাটমিক সুইচ ও দ্রুত রোলব্যাক।'],
                'scene' => 'river', 'featured' => true, 'published_at' => '2026-12-12 09:00:00',
            ],
            [
                'slug' => 'nginx-tuning-laravel-small-vps',
                'category' => 'devops',
                'title' => ['en' => 'Nginx tuning for Laravel on a small VPS', 'bn' => 'ছোট VPS-এ Laravel-এর জন্য Nginx টিউনিং'],
                'excerpt' => ['en' => 'Sizing PHP-FPM to your RAM, OPcache, compression and caching, with settings you can measure.', 'bn' => 'RAM অনুযায়ী PHP-FPM, OPcache, কমপ্রেশন ও ক্যাশিং।'],
                'scene' => 'pond', 'featured' => false, 'published_at' => '2026-11-20 09:00:00',
            ],
            [
                'slug' => 'headless-laravel-nextjs-seo-caching',
                'category' => 'nextjs',
                'title' => ['en' => 'Headless Laravel + Next.js: what I learned about SEO and caching', 'bn' => 'Headless Laravel + Next.js: SEO ও ক্যাশিং নিয়ে যা শিখেছি'],
                'excerpt' => ['en' => 'Server rendering, locale fallbacks, tag-based revalidation and safe HTML from a Laravel API.', 'bn' => 'সার্ভার রেন্ডারিং, লোকেল ফলব্যাক ও ট্যাগ-ভিত্তিক রিভ্যালিডেশন।'],
                'scene' => 'paddy', 'featured' => false, 'published_at' => '2026-10-15 09:00:00',
            ],
        ];

        $bodies = [
            'zero-downtime-deploys' => 'zero-downtime-deploys',
            'nginx-tuning-laravel-small-vps' => 'nginx-tuning-laravel-small-vps',
            'headless-laravel-nextjs-seo-caching' => 'headless-laravel-nextjs-seo',
        ];

        foreach ($posts as $i => $p) {
            $category = Category::query()->where(['type' => 'post', 'slug' => $p['category']])->first();
            $file = __DIR__.'/content/'.$bodies[$p['slug']].'.html';

            Post::query()->firstOrCreate(['slug' => $p['slug']], [
                'title' => $p['title'],
                'excerpt' => $p['excerpt'],
                'body' => ['en' => file_get_contents($file)],
                'category_id' => $category?->id,
                'scene' => $p['scene'],
                'featured' => $p['featured'],
                'status' => 'published',
                'published_at' => $p['published_at'],
                'sort_order' => $i,
            ]);
        }
    }
}
