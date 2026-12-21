<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * The consent column used to default to `true`. A stored `true` was therefore just that default, never a choice,
     * so reset it to NULL ("use the server default from TRACKING_REQUIRE_CONSENT"). The admin can still choose explicitly.
     */
    public function up(): void
    {
        DB::table('site_settings')->update(['tracking_require_consent' => null]);
    }

    public function down(): void
    {
        // Irreversible data reset; nothing to restore.
    }
};
