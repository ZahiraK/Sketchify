<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{

    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // Artist's primary art style e.g. "Abstract", "Realism"
            $table->string('art_style', 100)->nullable()->after('bio');

            // Array of preferred tools/mediums e.g. ["Digital", "Ink"]
            // Stored as JSON, cast to array in the User model
            $table->json('mediums')->nullable()->after('art_style');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['art_style', 'mediums']);
        });
    }
};
