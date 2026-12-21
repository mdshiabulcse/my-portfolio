<?php

use App\Models\SiteSetting;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('site_texts', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->string('group', 64)->index();
            $table->json('value')->nullable();
            $table->json('default_value')->nullable();
            $table->boolean('editable')->default(true);
            $table->timestamps();
        });

        Schema::create('site_settings', function (Blueprint $table) {
            $table->id();
            $table->string('hero_scene', 20)->default('land');
            $table->json('home')->nullable();
            $table->timestamps();
        });

        // The singleton always exists so GET /settings never 404s.
        DB::table('site_settings')->insert([
            'hero_scene' => 'land',
            'home' => json_encode(SiteSetting::DEFAULT_HOME),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('site_settings');
        Schema::dropIfExists('site_texts');
    }
};
