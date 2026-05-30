<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payouts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('artist_id')->constrained('users')->cascadeOnDelete();
            $table->decimal('amount', 12, 2);
            $table->string('status', 20)->default('requested'); // requested, approved, paid, rejected
            $table->string('payout_email')->nullable();
            $table->string('method', 50)->nullable();
            $table->foreignId('admin_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('notes', 500)->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();

            $table->index(['artist_id', 'status']);
            $table->index('status');
        });

        Schema::table('sketchbooks', function (Blueprint $table) {
            if (!Schema::hasColumn('sketchbooks', 'marketplace_pending')) {
                $table->boolean('marketplace_pending')->default(false)->after('is_for_sale');
            }
        });

        Schema::create('comment_reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('comment_id')->constrained('comments')->cascadeOnDelete();
            $table->foreignId('reporter_id')->constrained('users')->cascadeOnDelete();
            $table->string('reason', 500)->nullable();
            $table->string('status', 20)->default('pending'); // pending, reviewed, dismissed
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();

            $table->unique(['comment_id', 'reporter_id']);
            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('comment_reports');
        Schema::dropIfExists('payouts');

        Schema::table('sketchbooks', function (Blueprint $table) {
            if (Schema::hasColumn('sketchbooks', 'marketplace_pending')) {
                $table->dropColumn('marketplace_pending');
            }
        });
    }
};
