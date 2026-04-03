<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('live_sessions', function (Blueprint $table) {
            $table->text('message')->nullable()->after('title');
        });
        
        // Modifying an ENUM in Laravel without doctrine/dbal using a raw statement
        \Illuminate\Support\Facades\DB::statement("ALTER TABLE live_sessions MODIFY COLUMN status ENUM('live', 'ended', 'scheduled') DEFAULT 'live'");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Revert status to original
        \Illuminate\Support\Facades\DB::statement("ALTER TABLE live_sessions MODIFY COLUMN status ENUM('live', 'ended') DEFAULT 'live'");
        
        Schema::table('live_sessions', function (Blueprint $table) {
            $table->dropColumn('message');
        });
    }
};
