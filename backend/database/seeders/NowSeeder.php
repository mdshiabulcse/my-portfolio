<?php

namespace Database\Seeders;

use App\Models\NowItem;
use App\Models\TimelineEntry;
use Illuminate\Database\Seeder;

class NowSeeder extends Seeder
{
    public function run(): void
    {
        $items = [
            ['building', ['en' => 'This portfolio', 'bn' => 'এই পোর্টফোলিও']],
            ['learning', ['en' => 'Next.js App Router and ISR', 'bn' => 'Next.js App Router ও ISR']],
            ['reading', ['en' => 'Designing Data-Intensive Applications']],
        ];
        foreach ($items as $i => [$type, $text]) {
            NowItem::query()->firstOrCreate(['type' => $type, 'text->en' => $text['en']], ['text' => $text, 'sort_order' => $i]);
        }

        // Sample timeline copy - edit in the admin panel.
        $timeline = [
            ['2026-12-01', 'Launched the new portfolio', 'The site went live as a headless Laravel API with a Next.js frontend.'],
            ['2026-11-10', 'Wrote up my deployment setup', 'Documented how I ship Laravel releases without downtime.'],
            ['2026-09-15', 'Started the portfolio rebuild', 'Planned the content model, the API contract and the village-inspired design.'],
        ];
        foreach ($timeline as [$date, $title, $desc]) {
            TimelineEntry::query()->firstOrCreate(
                ['date' => $date, 'title->en' => $title],
                ['title' => ['en' => $title], 'description' => ['en' => $desc]],
            );
        }
    }
}
