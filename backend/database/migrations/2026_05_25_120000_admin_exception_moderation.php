<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('sketchbooks', function (Blueprint $table) {
            $table->text('admin_hidden_reason')->nullable()->after('review_status');
            $table->timestamp('admin_hidden_at')->nullable()->after('admin_hidden_reason');
        });

        Schema::table('pages', function (Blueprint $table) {
            $table->string('ai_failure_reason', 500)->nullable()->after('ai_status');
        });

        // AI-validated content is live by default; admin only hides when needed.
        DB::table('sketchbooks')
            ->where('review_status', 'pending')
            ->update(['review_status' => 'approved']);

        Schema::table('sketchbooks', function (Blueprint $table) {
            $table->enum('review_status', ['pending', 'approved', 'rejected'])
                ->default('approved')
                ->change();
        });
    }

    public function down(): void
    {
        Schema::table('sketchbooks', function (Blueprint $table) {
            $table->dropColumn(['admin_hidden_reason', 'admin_hidden_at']);
        });

        Schema::table('pages', function (Blueprint $table) {
            $table->dropColumn('ai_failure_reason');
        });

        Schema::table('sketchbooks', function (Blueprint $table) {
            $table->enum('review_status', ['pending', 'approved', 'rejected'])
                ->default('pending')
                ->change();
        });
    }
};
