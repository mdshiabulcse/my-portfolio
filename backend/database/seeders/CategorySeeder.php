<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $projects = [
            'healthcare' => ['Healthcare', 'স্বাস্থ্যসেবা'],
            'e-commerce' => ['E-commerce', 'ই-কমার্স'],
            'non-profit' => ['Non-profit', 'অলাভজনক'],
            'corporate' => ['Corporate', 'কর্পোরেট'],
            'education' => ['Education', 'শিক্ষা'],
            'web-application' => ['Web application', 'ওয়েব অ্যাপ্লিকেশন'],
            'events' => ['Events & conferences', 'ইভেন্ট ও সম্মেলন'],
        ];
        $posts = [
            'laravel' => ['Laravel', 'Laravel'],
            'python' => ['Python', 'Python'],
            'javascript' => ['JavaScript', 'JavaScript'],
            'devops' => ['DevOps', 'ডেভঅপস'],
            'nextjs' => ['Next.js', 'Next.js'],
            'research' => ['Research', 'গবেষণা'],
        ];

        foreach (['project' => $projects, 'post' => $posts] as $type => $set) {
            $i = 0;
            foreach ($set as $slug => [$en, $bn]) {
                Category::query()->firstOrCreate(
                    ['type' => $type, 'slug' => $slug],
                    ['name' => ['en' => $en, 'bn' => $bn], 'sort_order' => $i++],
                );
            }
        }
    }
}
