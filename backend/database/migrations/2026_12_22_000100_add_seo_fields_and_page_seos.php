<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private const TABLES = ['posts', 'research_notes', 'projects'];

    public function up(): void
    {
        foreach (self::TABLES as $name) {
            Schema::table($name, function (Blueprint $table) {
                $table->json('seo_title')->nullable();
                $table->json('seo_description')->nullable();
                $table->string('seo_image')->nullable();
                $table->boolean('seo_noindex')->default(false);
            });
        }

        Schema::create('page_seos', function (Blueprint $table) {
            $table->id();
            $table->string('page')->unique();
            $table->json('title')->nullable();
            $table->json('description')->nullable();
            $table->string('image')->nullable();
            $table->boolean('noindex')->default(false);
            $table->timestamps();
        });

        $now = now();
        foreach (['home', 'about', 'projects', 'blog', 'research', 'now', 'contact'] as $page) {
            DB::table('page_seos')->insertOrIgnore(['page' => $page, 'noindex' => false, 'created_at' => $now, 'updated_at' => $now]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('page_seos');
        foreach (self::TABLES as $name) {
            Schema::table($name, function (Blueprint $table) {
                $table->dropColumn(['seo_title', 'seo_description', 'seo_image', 'seo_noindex']);
            });
        }
    }
};
