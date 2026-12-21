<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** NULL = "use the server default" (TRACKING_REQUIRE_CONSENT in .env). */
    public function up(): void
    {
        Schema::table('site_settings', function (Blueprint $table) {
            $table->boolean('tracking_require_consent')->nullable()->default(null)->change();
        });
    }

    public function down(): void
    {
        Schema::table('site_settings', function (Blueprint $table) {
            $table->boolean('tracking_require_consent')->default(true)->nullable(false)->change();
        });
    }
};
