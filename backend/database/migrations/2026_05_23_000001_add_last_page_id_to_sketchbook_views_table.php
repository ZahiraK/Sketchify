<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('sketchbook_views', function (Blueprint $table) {
            $table->foreignId('last_page_id')
                ->nullable()
                ->after('sketchbook_id')
                ->constrained('pages')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('sketchbook_views', function (Blueprint $table) {
            $table->dropForeign(['last_page_id']);
            $table->dropColumn('last_page_id');
        });
    }
};
