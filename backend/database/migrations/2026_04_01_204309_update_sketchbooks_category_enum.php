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

        // Step 1: expand enum to include BOTH old and new values
        DB::statement("
            ALTER TABLE sketchbooks
            MODIFY COLUMN category
            ENUM('personal','professional','completed','in_progress')
            NULL DEFAULT NULL
        ");

        // Step 2: migrate old data to the closest new equivalent
        DB::statement("
            UPDATE sketchbooks
            SET category = 'in_progress'
            WHERE category IN ('personal', 'professional')
        ");

        // Step 3: now safe to narrow enum to only the new values
        DB::statement("
            ALTER TABLE sketchbooks
            MODIFY COLUMN category
            ENUM('in_progress','completed')
            NULL DEFAULT NULL
        ");
    }

    public function down(): void
    {
        if (DB::getDriverName() === 'sqlite') {
            return;
        }

        // Step 1: expand temporarily
        DB::statement("
            ALTER TABLE sketchbooks
            MODIFY COLUMN category
            ENUM('personal','professional','completed','in_progress')
            NULL DEFAULT NULL
        ");

        // Step 2: map back
        DB::statement("
            UPDATE sketchbooks
            SET category = 'personal'
            WHERE category = 'in_progress'
        ");

        // Step 3: restore original enum
        DB::statement("
            ALTER TABLE sketchbooks
            MODIFY COLUMN category
            ENUM('personal','professional','completed')
            NULL DEFAULT NULL
        ");
    }
};
