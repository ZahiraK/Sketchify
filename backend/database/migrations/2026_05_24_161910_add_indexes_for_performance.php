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
            $table->index('review_status');
            $table->index('visibility');
            $table->index('is_for_sale');
            $table->index('created_at');
            $table->index(['review_status', 'created_at'], 'sketchbooks_status_created_idx');
            $table->index(['visibility', 'updated_at'],    'sketchbooks_vis_updated_idx');
        });

        Schema::table('purchases', function (Blueprint $table) {
            $table->index('status');
            $table->index('created_at');
            $table->index(['status', 'created_at'], 'purchases_status_created_idx');
        });

        Schema::table('pages', function (Blueprint $table) {
            $table->index('ai_status');
            $table->index(['sketchbook_id', 'ai_status'], 'pages_sketchbook_ai_idx');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->index(['is_artist', 'is_verified'], 'users_artist_verified_idx');
            $table->index(['is_artist', 'balance'],     'users_artist_balance_idx');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('sketchbooks', function (Blueprint $table) {
            $table->dropIndex(['review_status']);
            $table->dropIndex(['visibility']);
            $table->dropIndex(['is_for_sale']);
            $table->dropIndex(['created_at']);
            $table->dropIndex('sketchbooks_status_created_idx');
            $table->dropIndex('sketchbooks_vis_updated_idx');
        });

        Schema::table('purchases', function (Blueprint $table) {
            $table->dropIndex(['status']);
            $table->dropIndex(['created_at']);
            $table->dropIndex('purchases_status_created_idx');
        });

        Schema::table('pages', function (Blueprint $table) {
            $table->dropIndex(['ai_status']);
            $table->dropIndex('pages_sketchbook_ai_idx');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropIndex('users_artist_verified_idx');
            $table->dropIndex('users_artist_balance_idx');
        });
    }
};
