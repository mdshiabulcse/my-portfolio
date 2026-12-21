<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('site_settings', function (Blueprint $table) {
            $table->string('google_tag_id')->nullable();
            $table->string('facebook_pixel_id')->nullable();
            $table->boolean('tracking_require_consent')->default(true);
        });
    }

    public function down(): void
    {
        Schema::table('site_settings', function (Blueprint $table) {
            $table->dropColumn(['google_tag_id', 'facebook_pixel_id', 'tracking_require_consent']);
        });
    }
};
