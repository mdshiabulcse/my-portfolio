<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('profiles', function (Blueprint $t) {
            $t->id();
            $t->string('name');
            $t->json('headline')->nullable();
            $t->json('tagline')->nullable();
            $t->json('tagline_secondary')->nullable();
            $t->json('summary')->nullable();
            $t->json('story')->nullable();
            $t->string('location')->nullable();
            $t->string('email')->nullable();
            $t->string('avatar')->nullable();
            $t->string('cv_path')->nullable();
            $t->boolean('available_for_work')->default(true);
            $t->unsignedSmallInteger('years_experience')->default(0);
            $t->json('socials')->nullable();
            $t->json('stats')->nullable();
            $t->json('facts')->nullable();
            $t->timestamps();
        });

        Schema::create('experiences', function (Blueprint $t) {
            $t->id();
            $t->string('company');
            $t->json('role');
            $t->string('location')->nullable();
            $t->string('start', 7);
            $t->string('end', 7)->nullable();
            $t->json('description')->nullable();
            $t->unsignedInteger('sort_order')->default(0)->index();
            $t->timestamps();
        });

        Schema::create('skill_groups', function (Blueprint $t) {
            $t->id();
            $t->json('name');
            $t->json('items')->nullable();
            $t->unsignedInteger('sort_order')->default(0)->index();
            $t->timestamps();
        });

        Schema::create('education', function (Blueprint $t) {
            $t->id();
            $t->json('degree');
            $t->string('institution');
            $t->string('period')->nullable();
            $t->unsignedInteger('sort_order')->default(0)->index();
            $t->timestamps();
        });

        Schema::create('certifications', function (Blueprint $t) {
            $t->id();
            $t->json('title');
            $t->string('issuer');
            $t->string('period')->nullable();
            $t->unsignedInteger('sort_order')->default(0)->index();
            $t->timestamps();
        });

        Schema::create('languages', function (Blueprint $t) {
            $t->id();
            $t->json('name');
            $t->json('level')->nullable();
            $t->unsignedInteger('sort_order')->default(0)->index();
            $t->timestamps();
        });

        Schema::create('testimonials', function (Blueprint $t) {
            $t->id();
            $t->string('name');
            $t->string('role')->nullable();
            $t->json('quote');
            $t->unsignedInteger('sort_order')->default(0)->index();
            $t->timestamps();
        });

        Schema::create('categories', function (Blueprint $t) {
            $t->id();
            $t->string('type', 20);
            $t->string('slug');
            $t->json('name');
            $t->unsignedInteger('sort_order')->default(0);
            $t->timestamps();
            $t->unique(['type', 'slug']);
        });

        Schema::create('projects', function (Blueprint $t) {
            $t->id();
            $t->string('slug')->unique();
            $t->json('title');
            $t->json('summary')->nullable();
            $t->json('role')->nullable();
            $t->string('status', 20)->default('growing')->index();
            $t->foreignId('category_id')->nullable()->constrained('categories')->nullOnDelete();
            $t->json('tags')->nullable();
            $t->string('scene', 20)->default('land');
            $t->string('cover')->nullable();
            $t->unsignedSmallInteger('year')->nullable();
            $t->boolean('featured')->default(false)->index();
            $t->string('live_url')->nullable();
            $t->json('steps')->nullable();
            $t->json('metrics')->nullable();
            $t->json('body')->nullable();
            $t->json('gallery')->nullable();
            $t->boolean('is_published')->default(true);
            $t->timestamp('published_at')->nullable()->index();
            $t->unsignedInteger('sort_order')->default(0)->index();
            $t->timestamps();
        });

        Schema::create('posts', function (Blueprint $t) {
            $t->id();
            $t->string('slug')->unique();
            $t->json('title');
            $t->json('excerpt')->nullable();
            $t->json('body')->nullable();
            $t->foreignId('category_id')->nullable()->constrained('categories')->nullOnDelete();
            $t->string('scene', 20)->default('river');
            $t->string('cover')->nullable();
            $t->boolean('featured')->default(false)->index();
            $t->string('status', 20)->default('draft');
            $t->timestamp('published_at')->nullable();
            $t->unsignedInteger('sort_order')->default(0);
            $t->timestamps();
            $t->index(['status', 'published_at']);
        });

        Schema::create('post_project', function (Blueprint $t) {
            $t->foreignId('project_id')->constrained()->cascadeOnDelete();
            $t->foreignId('post_id')->constrained()->cascadeOnDelete();
            $t->primary(['project_id', 'post_id']);
        });

        Schema::create('research_notes', function (Blueprint $t) {
            $t->id();
            $t->string('slug')->unique();
            $t->json('title');
            $t->json('summary')->nullable();
            $t->json('body')->nullable();
            $t->string('status', 20)->default('seed')->index();
            $t->unsignedTinyInteger('progress')->default(0);
            $t->json('tags')->nullable();
            $t->boolean('is_published')->default(true);
            $t->timestamp('published_at')->nullable()->index();
            $t->unsignedInteger('sort_order')->default(0);
            $t->timestamps();
        });

        Schema::create('now_items', function (Blueprint $t) {
            $t->id();
            $t->string('type', 20)->index();
            $t->json('text');
            $t->unsignedInteger('sort_order')->default(0);
            $t->timestamps();
        });

        Schema::create('timeline_entries', function (Blueprint $t) {
            $t->id();
            $t->date('date')->index();
            $t->json('title');
            $t->json('description')->nullable();
            $t->timestamps();
        });

        Schema::create('messages', function (Blueprint $t) {
            $t->id();
            $t->string('name', 100);
            $t->string('email');
            $t->text('message');
            $t->string('ip', 45)->nullable();
            $t->timestamp('read_at')->nullable()->index();
            $t->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['messages', 'timeline_entries', 'now_items', 'research_notes', 'post_project', 'posts', 'projects', 'categories', 'testimonials', 'languages', 'certifications', 'education', 'skill_groups', 'experiences', 'profiles'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
