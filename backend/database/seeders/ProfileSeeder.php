<?php

namespace Database\Seeders;

use App\Models\Certification;
use App\Models\Education;
use App\Models\Experience;
use App\Models\Language;
use App\Models\Profile;
use App\Models\SkillGroup;
use App\Models\Testimonial;
use Illuminate\Database\Seeder;

class ProfileSeeder extends Seeder
{
    public function run(): void
    {
        // The "story" below is EDITABLE SAMPLE COPY - rewrite it in the admin panel in your own words.
        $storyEn = '<p>I grew up in a village, where life follows the seasons. Mornings began at the pond, where we swam until the sun was high, and evenings were spent fishing in the river with a simple rod and a lot of patience.</p>'
            .'<p>When the rains came, the whole family went to the paddy fields to plant rice, seedling by seedling, knee-deep in water. Nobody could hurry the crop. You prepared the soil, planted with care, watched the water, and harvested when it was ready.</p>'
            .'<p>Those years taught me patience, care and respect for the small details that decide whether something grows. I build software the same way: I prepare the ground, plant carefully, tend what I have shipped, and keep it running season after season.</p>';
        $storyBn = '<p>আমি বড় হয়েছি এক গ্রামে, যেখানে জীবন চলে ঋতুর ছন্দে। ভোর হতো পুকুরে, রোদ চড়া না হওয়া পর্যন্ত সাঁতার কাটতাম, আর সন্ধ্যায় নদীর পাড়ে ছিপ নিয়ে বসে থাকতাম অনেক ধৈর্য নিয়ে।</p>'
            .'<p>বর্ষা এলে পুরো পরিবার ধানক্ষেতে নেমে হাঁটুজলে একটা একটা করে চারা রোপণ করত। ফসলকে তাড়াহুড়ো করানো যায় না। মাটি তৈরি করতে হয়, যত্ন করে রোপণ করতে হয়, জলের দিকে নজর রাখতে হয়, আর সময় হলে ফসল তুলতে হয়।</p>'
            .'<p>সেই দিনগুলো আমাকে শিখিয়েছে ধৈর্য, যত্ন আর ছোট ছোট খুঁটিনাটির প্রতি শ্রদ্ধা। আমি সফটওয়্যারও একইভাবে বানাই: জমি প্রস্তুত করি, যত্নে বুনি, যা চালু করেছি তার পরিচর্যা করি, আর ঋতুর পর ঋতু সেটাকে সচল রাখি।</p>';

        $summary = 'Software engineer with 6+ years of experience building scalable web applications, including Health Management Information Systems (HMIS), Point-of-Sale (POS), e-commerce and conference platforms, at Vision Eye Hospital and Agile Tech Solution. Works across PHP (Laravel), Python and JavaScript (Vue.js, Next.js) with MySQL and PostgreSQL, and delivers RESTful APIs and modern web interfaces. Comfortable with Ubuntu server management, Docker and CI/CD pipelines using GitHub Actions, and with deploying and running production environments on DigitalOcean. Focused on clean, secure and maintainable code, performance, and working well in agile teams.';

        if (! Profile::query()->exists()) {
            Profile::query()->create([
                'name' => 'Md. Shiabul Islam',
                'headline' => ['en' => 'Software Engineer (PHP, Python & JavaScript)', 'bn' => 'সফটওয়্যার ইঞ্জিনিয়ার (PHP, Python ও JavaScript)'],
                'tagline' => ['en' => 'I grow reliable web platforms', 'bn' => 'আমি নির্ভরযোগ্য ওয়েব প্ল্যাটফর্ম গড়ে তুলি'],
                // The secondary line is deliberately Bengali for every locale (stored under "en" so it never falls back to empty).
                'tagline_secondary' => ['en' => 'গ্রামের মাটি থেকে ওয়েবের দুনিয়ায়', 'bn' => 'গ্রামের মাটি থেকে ওয়েবের দুনিয়ায়'],
                'intro' => ['en' => 'Software engineer from Dhaka working across PHP, Python and JavaScript. Raised in a village, I build software the way farmers grow rice: with patience, care and steady work.', 'bn' => 'ঢাকাভিত্তিক সফটওয়্যার ইঞ্জিনিয়ার, কাজ করি PHP, Python ও JavaScript নিয়ে। গ্রামে বড় হয়ে ওঠা আমি কৃষকের ধান চাষের মতোই ধৈর্য, যত্ন আর নিয়মিত পরিশ্রমে সফটওয়্যার গড়ি।'],
                'summary' => ['en' => $summary],
                'story' => ['en' => $storyEn, 'bn' => $storyBn],
                'location' => 'Dhaka, Bangladesh',
                'email' => 'md.shiabul.cse@gmail.com',
                'available_for_work' => true,
                'years_experience' => 6,
                'socials' => [
                    ['type' => 'linkedin', 'label' => 'LinkedIn', 'url' => 'https://linkedin.com/in/md-shiabul-islam'],
                    ['type' => 'github', 'label' => 'GitHub', 'url' => 'https://github.com/mdshiabulcse'],
                    ['type' => 'website', 'label' => 'Website', 'url' => 'https://www.shiabul.com'],
                ],
                'stats' => [
                    ['value' => '6+', 'label' => ['en' => 'Years', 'bn' => 'বছর']],
                    ['value' => '9+', 'label' => ['en' => 'Products', 'bn' => 'প্রোডাক্ট']],
                    ['value' => '100%', 'label' => ['en' => 'Uptime', 'bn' => 'আপটাইম']],
                ],
                'facts' => [
                    ['value' => '30%', 'label' => ['en' => 'less manual work', 'bn' => 'কম ম্যানুয়াল কাজ']],
                    ['value' => '100%', 'label' => ['en' => 'server uptime', 'bn' => 'সার্ভার আপটাইম']],
                ],
            ]);
        }

        // Source: the owner's LinkedIn history (most recent first). Descriptions only use what the profile states.
        $experiences = [
            ['Vision Eye Hospital', 'Senior Software Development Engineer', '2026-01', null,
                'Responsible for developing, maintaining and optimizing enterprise healthcare applications, including HMIS, EMR, LIS, Pharmacy and more.'],
            ['Vision Eye Hospital', 'Software Development Engineer', '2024-01', '2025-12',
                'Specialized in secure, scalable and high-performance web applications using PHP (Laravel) and JavaScript (Vue.js).'],
            ['Vision Eye Hospital', 'Software Developer', '2022-09', '2023-12',
                'Designed and maintained critical systems, including Hospital Management Software and POS platforms, using Laravel, Vue.js and MySQL.'],
            ['Vision Eye Hospital', 'Junior Software Developer', '2021-01', '2022-08',
                'Started at Vision Eye Hospital building PHP applications and server-side features.'],
            ['Agile Tech Solution', 'Junior Software Developer', '2020-01', '2020-12',
                'Laravel developer on backend systems and web solutions. Collaborated with senior developers. Implemented responsive designs and interfaces.'],
            ['Meena Bazar', 'Salesperson', '2019-03', '2019-04',
                'Retail sales associate at the Malibagh outlet, helping customers find the products they needed.'],
        ];
        foreach ($experiences as $i => [$company, $role, $start, $end, $desc]) {
            Experience::query()->firstOrCreate(['company' => $company, 'start' => $start], [
                'role' => ['en' => $role], 'location' => 'Dhaka, Bangladesh', 'end' => $end,
                'description' => ['en' => $desc], 'sort_order' => $i,
            ]);
        }

        $skills = [
            ['Programming languages', ['PHP', 'Python', 'JavaScript']],
            ['Backend & data', ['Laravel', 'CodeIgniter', 'REST API', 'MySQL', 'PostgreSQL']],
            ['Frontend', ['Vue.js', 'Nuxt.js', 'Next.js', 'HTML5', 'CSS3', 'Bootstrap']],
            ['DevOps & Infrastructure', ['Git', 'Ubuntu Server', 'Nginx', 'MikroTik', 'Docker', 'GitHub Actions']],
        ];
        foreach ($skills as $i => [$name, $items]) {
            SkillGroup::query()->firstOrCreate(['name->en' => $name], ['name' => ['en' => $name], 'items' => $items, 'sort_order' => $i]);
        }

        foreach ([['English', 'Fluent', 'ইংরেজি', 'সাবলীল'], ['Bengali', 'Native', 'বাংলা', 'মাতৃভাষা']] as $i => [$n, $l, $nb, $lb]) {
            Language::query()->firstOrCreate(['name->en' => $n], ['name' => ['en' => $n, 'bn' => $nb], 'level' => ['en' => $l, 'bn' => $lb], 'sort_order' => $i]);
        }

        $education = [
            ['B.Sc. in Computer Science & Engineering', 'Southeast University', 'Aug 2022 – 2025'],
            ['Diploma in Computer Science', 'Rajshahi Polytechnic Institute', 'Aug 2014 – 2018'],
        ];
        foreach ($education as $i => [$degree, $inst, $period]) {
            Education::query()->firstOrCreate(['institution' => $inst], ['degree' => ['en' => $degree], 'period' => $period, 'sort_order' => $i]);
        }

        Certification::query()->firstOrCreate(['issuer' => 'Creative IT', 'title->en' => 'PHP & Laravel Development'], [
            'title' => ['en' => 'PHP & Laravel Development'], 'period' => 'Nov 2019 – 2020', 'sort_order' => 0,
        ]);

        $testimonials = [
            ['Philip Lungu', 'Director, ugzambia.com (POS system)', 'Working with Shiabul was a pleasure. He quickly understood our requirements and implemented elegant solutions to complex problems. A true professional!'],
            ['Gizm Odder', 'Care Connect', 'Developer tried to help to implement complex logic and will surely continue to work with him.'],
        ];
        foreach ($testimonials as $i => [$name, $role, $quote]) {
            Testimonial::query()->firstOrCreate(['name' => $name], ['role' => $role, 'quote' => ['en' => $quote], 'sort_order' => $i]);
        }
    }
}
