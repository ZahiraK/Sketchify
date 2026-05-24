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
        Schema::table('sketchbooks', function (Blueprint $table) {
            $table->enum('review_status', ['pending', 'approved', 'rejected'])
                  ->default('pending')
                  ->after('visibility');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('sketchbooks', function (Blueprint $table) {
            $table->dropColumn('review_status');
        });
    }
};
