<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        if (DB::getDriverName() === 'sqlite') {
            return;
        }

        DB::statement("ALTER TABLE notifications MODIFY COLUMN type ENUM(
            'new_follower',
            'new_message',
            'sketchbook_like',
            'live_start',
            'sale_success',
            'system_alert',
            'pending_review',
            'new_user',
            'new_sale'
        ) NOT NULL");
    }

    public function down(): void
    {
        if (DB::getDriverName() === 'sqlite') {
            return;
        }

        DB::statement("ALTER TABLE notifications MODIFY COLUMN type ENUM(
            'new_follower',
            'new_message',
            'sketchbook_like',
            'live_start',
            'sale_success',
            'system_alert'
        ) NOT NULL");
    }
};
