<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Post;
use App\Models\Project;
use Illuminate\Database\Seeder;

/**
 * Real projects. Descriptions and step texts are qualitative starter copy (no invented client numbers);
 * only the 30% less manual work / 100% uptime facts are quantified. `year` is left empty where unknown.
 */
class ProjectSeeder extends Seeder
{
    public function run(): void
    {
        $projects = [
            [
                'slug' => 'bgs-17th-conference-2026', 'title' => ['en' => 'BGS 17th Annual Conference 2026', 'bn' => 'বিজিএস ১৭তম বার্ষিক সম্মেলন ২০২৬'],
                'url' => 'https://bgs17th.bgsglaucoma.com/', 'status' => 'harvested', 'category' => 'events', 'scene' => 'pond',
                'year' => 2026, 'featured' => true, 'tags' => [],
                'summary' => ['en' => "Website for the Bangladesh Glaucoma Society's 17th Annual Conference and 7th International Glaucoma Meeting (4–5 December 2026, Radisson Blu Dhaka Water Garden)."],
                'role' => ['en' => 'Web developer'],
                'steps' => [
                    'problem' => ['en' => 'The society needed a dedicated, easy-to-share website for its annual conference and international meeting.'],
                    'approach' => ['en' => 'Designed and built the conference website so the event details, dates and venue are in one clear place.'],
                    'result' => ['en' => 'A live conference website for the 2026 meeting.'],
                ],
            ],
            [
                'slug' => 'bvrs-conference-2026', 'title' => ['en' => 'BVRS Conference 2026', 'bn' => 'বিভিআরএস সম্মেলন ২০২৬'],
                'url' => 'https://bvrs2026.bvrs.org.bd/', 'status' => 'growing', 'category' => 'events', 'scene' => 'river',
                'year' => 2026, 'featured' => true, 'tags' => [],
                'summary' => ['en' => 'Website for the annual conference of the Bangladesh Vitreo Retina Society, bringing together vitreoretinal specialists, ophthalmologists and researchers.'],
                'role' => ['en' => 'Web developer'],
                'steps' => [
                    'problem' => ['en' => 'The society needed a clear home for its annual conference for specialists and researchers.'],
                    'approach' => ['en' => 'Built a dedicated conference website, separate from the main society site.'],
                    'result' => ['en' => 'A live site for the 2026 conference.'],
                ],
            ],
            [
                'slug' => 'dolbear', 'title' => ['en' => 'Dolbear', 'bn' => 'ডলবিয়ার'],
                'url' => 'https://dolbear.com.bd/', 'status' => 'growing', 'category' => 'e-commerce', 'scene' => 'village',
                'featured' => true, 'tags' => ['Laravel', 'Next.js', 'TypeScript', 'MySQL', 'Redis'],
                'summary' => ['en' => 'A multi-vendor e-commerce platform for authentic products in Bangladesh, with official warranty, EMI, cash on delivery and nationwide delivery.'],
                'role' => ['en' => 'Developer'],
                'steps' => [
                    'problem' => ['en' => 'Shoppers needed a trustworthy place to buy authentic products with warranty, flexible payment and delivery across the country.'],
                    'approach' => ['en' => 'Built a marketplace as a Laravel API with an admin panel and a Next.js storefront.'],
                    'result' => ['en' => 'A live marketplace for authentic products.'],
                ],
            ],
            [
                'slug' => 'bvrs', 'title' => ['en' => 'Bangladesh Vitreo Retina Society (BVRS)', 'bn' => 'বাংলাদেশ ভিট্রিও রেটিনা সোসাইটি (বিভিআরএস)'],
                'url' => 'https://bvrs.org.bd/', 'status' => 'harvested', 'category' => 'healthcare', 'scene' => 'paddy',
                'tags' => [],
                'summary' => ['en' => 'The official website of the Bangladesh Vitreo Retina Society.'],
                'role' => ['en' => 'Web developer'],
                'steps' => [
                    'problem' => ['en' => 'The society needed an official online presence for its members and events.'],
                    'approach' => ['en' => 'Designed and built the society website.'],
                    'result' => ['en' => 'A live official website.'],
                ],
            ],
            [
                'slug' => 'vision-eye-hospital', 'title' => ['en' => 'Vision Eye Hospital', 'bn' => 'ভিশন আই হাসপাতাল'],
                'url' => 'https://visioneyebd.org/', 'status' => 'growing', 'category' => 'healthcare', 'scene' => 'paddy',
                'year' => 2021, 'featured' => true,
                'tags' => ['Laravel', 'Vue.js', 'MySQL', 'Ubuntu', 'Nginx'],
                'summary' => ['en' => 'Hospital management system, POS, HR and accounting for a busy eye hospital.', 'bn' => 'ব্যস্ত একটি চক্ষু হাসপাতালের জন্য হাসপাতাল ম্যানেজমেন্ট সিস্টেম, POS, এইচআর ও অ্যাকাউন্টিং।'],
                'role' => ['en' => 'Full-stack developer and server administrator'],
                'steps' => [
                    'problem' => ['en' => 'Hospital teams relied on manual, disconnected processes for patients, billing, HR and accounts.'],
                    'approach' => ['en' => 'Built an integrated ERP with Laravel and Vue.js covering the hospital workflow, POS, HR and accounting, and ran it on a managed Ubuntu and Nginx server.'],
                    'result' => ['en' => 'Less repetitive manual work and a platform that stays reliably available for daily hospital operations.'],
                ],
                'metrics' => [
                    ['value' => '30%', 'label' => ['en' => 'less manual work', 'bn' => 'কম ম্যানুয়াল কাজ']],
                    ['value' => '100%', 'label' => ['en' => 'server uptime', 'bn' => 'সার্ভার আপটাইম']],
                ],
            ],
            [
                'slug' => 'vision-aid-foundation', 'title' => ['en' => 'Vision Aid Foundation', 'bn' => 'ভিশন এইড ফাউন্ডেশন'],
                'url' => 'https://visionaidfoundation.org/', 'status' => 'harvested', 'category' => 'non-profit', 'scene' => 'pond',
                'featured' => true, 'tags' => ['Laravel', 'MySQL', 'Bootstrap'],
                'summary' => ['en' => 'A website for a non-profit eye care foundation, built to be easy for the team to keep updated.'],
                'role' => ['en' => 'Web developer'],
                'steps' => [
                    'problem' => ['en' => 'The foundation needed a clear public presence to share its work and reach supporters.'],
                    'approach' => ['en' => 'Designed and built a responsive website with content the team can manage themselves.'],
                    'result' => ['en' => 'A live, maintainable website that presents the foundation and its programs.'],
                ],
            ],
            [
                'slug' => 'chasma-world', 'title' => ['en' => 'Chasma World', 'bn' => 'চশমা ওয়ার্ল্ড'],
                'url' => 'https://chasmaworld.com/', 'status' => 'growing', 'category' => 'e-commerce', 'scene' => 'river',
                'featured' => true, 'tags' => ['Laravel', 'Vue.js', 'MySQL', 'Bootstrap', 'Ubuntu', 'Payment Gateway API'],
                'summary' => ['en' => 'An e-commerce store for eyewear with an integrated POS, so online and in-store sales share one system.'],
                'role' => ['en' => 'Full-stack developer'],
                'steps' => [
                    'problem' => ['en' => 'Online orders and in-store sales were tracked separately, which made stock and reporting harder.'],
                    'approach' => ['en' => 'Built a Laravel and Vue.js store with an integrated POS and a payment gateway API, deployed on Ubuntu.'],
                    'result' => ['en' => 'One platform for online and in-store sales with online payments.'],
                ],
            ],
            [
                'slug' => 'hexagon-global', 'title' => ['en' => 'Hexagon Global', 'bn' => 'হেক্সাগন গ্লোবাল'],
                'url' => 'https://www.hexagonglobal.net/', 'status' => 'harvested', 'category' => 'corporate', 'scene' => 'village',
                'tags' => ['HTML', 'CSS', 'JavaScript', 'Bootstrap'],
                'summary' => ['en' => 'A corporate website with a clean, responsive front-end.'],
                'role' => ['en' => 'Front-end developer'],
            ],
            [
                'slug' => 'bavis', 'title' => ['en' => 'BAVIS', 'bn' => 'BAVIS'],
                'url' => 'https://bavis.visionbd.org/', 'status' => 'harvested', 'category' => 'education', 'scene' => 'river',
                'tags' => ['Laravel', 'jQuery', 'MySQL', 'Bootstrap'],
                'summary' => ['en' => 'An education platform for an institute, with administration and public pages.'],
                'role' => ['en' => 'Backend developer'],
            ],
            [
                'slug' => 'dristi-eye-hospital', 'title' => ['en' => 'Dristi Eye Hospital', 'bn' => 'দৃষ্টি আই হাসপাতাল'],
                'url' => 'https://dristieyehospital.com/', 'status' => 'harvested', 'category' => 'healthcare', 'scene' => 'paddy',
                'tags' => ['Laravel', 'Vue.js', 'MySQL', 'Bootstrap'],
                'summary' => ['en' => 'A website and management features for an eye hospital.'],
                'role' => ['en' => 'Full-stack developer'],
            ],
            [
                'slug' => 'doctuch', 'title' => ['en' => 'Doctuch', 'bn' => 'ডক্টাচ'],
                'url' => 'https://www.doctuch.com/', 'status' => 'harvested', 'category' => 'healthcare', 'scene' => 'pond',
                'tags' => ['Laravel', 'Vue.js', 'Bootstrap', 'MySQL', 'jQuery'],
                'summary' => ['en' => 'A healthcare web application connecting patients and doctors.'],
                'role' => ['en' => 'Full-stack developer'],
            ],
            [
                'slug' => 'searchdin', 'title' => ['en' => 'SearchDin', 'bn' => 'SearchDin'],
                'url' => 'http://searchdin.com/', 'status' => 'growing', 'category' => 'web-application', 'scene' => 'land',
                'tags' => ['PHP', 'Laravel', 'Vue.js', 'Elasticsearch'],
                'summary' => ['en' => 'A search-driven web application powered by Elasticsearch.'],
                'role' => ['en' => 'Full-stack developer'],
            ],
            [
                'slug' => 'bgs-glaucoma', 'title' => ['en' => 'BGS Glaucoma', 'bn' => 'বিজিএস গ্লুকোমা'],
                'url' => 'https://bgsglaucoma.com/', 'status' => 'harvested', 'category' => 'healthcare', 'scene' => 'village',
                'tags' => ['Laravel', 'Bootstrap', 'MySQL', 'jQuery'],
                'summary' => ['en' => 'A website for a medical organization focused on glaucoma care.'],
                'role' => ['en' => 'Web developer'],
            ],
        ];
        // "medical organization" fits the healthcare category.

        $order = 0;
        foreach ($projects as $p) {
            $category = Category::query()->where(['type' => 'project', 'slug' => $p['category']])->first();
            $project = Project::query()->firstOrCreate(['slug' => $p['slug']], [
                'title' => $p['title'],
                'summary' => $p['summary'],
                'role' => $p['role'] ?? null,
                'status' => $p['status'],
                'category_id' => $category?->id,
                'tags' => $p['tags'],
                'scene' => $p['scene'],
                'year' => $p['year'] ?? null,
                'featured' => $p['featured'] ?? false,
                'live_url' => $p['url'],
                'steps' => $p['steps'] ?? null,
                'metrics' => $p['metrics'] ?? null,
                'is_published' => true,
                'published_at' => now()->subDays(100 - $order),
                'sort_order' => $order,
            ]);
            $order++;

            if ($project->wasRecentlyCreated && in_array($p['slug'], ['vision-eye-hospital', 'chasma-world'], true)) {
                $related = Post::query()->whereIn('slug', ['zero-downtime-deploys', 'nginx-tuning-laravel-small-vps'])->pluck('id');
                $project->relatedPosts()->syncWithoutDetaching($related);
            }
        }
    }
}
