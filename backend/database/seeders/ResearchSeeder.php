<?php

namespace Database\Seeders;

use App\Models\ResearchNote;
use Illuminate\Database\Seeder;

/** SAMPLE research notes - edit or replace in the admin panel. */
class ResearchSeeder extends Seeder
{
    public function run(): void
    {
        $notes = [
            [
                'slug' => 'headless-laravel-nextjs-seo',
                'title' => ['en' => 'Headless Laravel + Next.js for multilingual SEO', 'bn' => 'বহুভাষিক SEO-র জন্য Headless Laravel + Next.js'],
                'summary' => ['en' => 'Can a Laravel API with a Next.js frontend deliver fast, indexable pages in six languages without duplicate content?'],
                'body' => ['en' => '<h2>Question</h2><p>How should a headless setup expose translations so search engines only index real translations and fall back gracefully otherwise?</p><h2>Approach</h2><p>The API returns, for every item, the list of locales that have a real translation plus an <code>is_fallback</code> flag. The frontend uses them for <code>hreflang</code> alternates, a fallback notice, and <code>noindex</code> on fallback pages.</p><h2>Status</h2><p>The approach is implemented on this site. I am still measuring how crawlers treat the fallback pages over time.</p>'],
                'status' => 'casting', 'progress' => 60, 'tags' => ['SEO', 'Next.js', 'Laravel', 'i18n'],
            ],
            [
                'slug' => 'queue-workers-report-generation',
                'title' => ['en' => 'Queue workers for report generation', 'bn' => 'রিপোর্ট জেনারেশনে কিউ ওয়ার্কার'],
                'summary' => ['en' => 'Moving heavy report generation out of the request cycle made the interface much faster and more predictable.'],
                'body' => ['en' => '<h2>Problem</h2><p>Large reports in a hospital system were generated while the user waited, so pages felt slow and sometimes timed out.</p><h2>What I did</h2><p>Report generation moved to queued jobs run by supervised workers. The user gets an immediate response and downloads the file when it is ready.</p><h2>Result</h2><p>The interface became much faster and more predictable, and long reports no longer block web workers.</p>'],
                'status' => 'caught', 'progress' => 100, 'tags' => ['Laravel', 'Queues', 'Performance'],
            ],
            [
                'slug' => 'ai-assisted-form-triage',
                'title' => ['en' => 'AI-assisted form triage', 'bn' => 'এআই-সহায়ক ফর্ম ট্রায়াজ'],
                'summary' => ['en' => 'An early idea: use a language model to categorize and prioritize incoming contact or support forms.'],
                'body' => ['en' => '<h2>Idea</h2><p>Incoming messages could be labelled by topic and urgency, so the important ones surface first.</p><h2>Open questions</h2><p>Privacy of the message content, how to keep a human in the loop, and how to measure whether triage actually saves time.</p>'],
                'status' => 'seed', 'progress' => 10, 'tags' => ['AI', 'Automation'],
            ],
        ];

        foreach ($notes as $i => $n) {
            ResearchNote::query()->firstOrCreate(['slug' => $n['slug']], $n + [
                'is_published' => true,
                'published_at' => now()->setDate(2026, 12 - $i, 5)->setTime(9, 0),
                'sort_order' => $i,
            ]);
        }
    }
}
