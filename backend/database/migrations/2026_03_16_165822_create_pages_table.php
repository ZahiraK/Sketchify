<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sketchbook_id')->constrained()->onDelete('cascade');

            // Order for drag & drop reordering in the editor
            $table->unsignedInteger('order_index');

            // Star a page as important (cover highlight or featured page)
            $table->boolean('is_starred')->default(false);

            // ── Image Pipeline (3 versions stored on S3) ──────────────────────
            // Raw photo uploaded by the artist
            $table->string('image_url_original', 255);

            // Processed by AI (perspective corrected, cleaned up)
            $table->string('image_url_processed', 255)->nullable();

            // Small thumbnail for grid/list view performance
            $table->string('image_url_thumbnail', 255)->nullable();

            // ── AI Processing State ───────────────────────────────────────────
            // pending   → just uploaded, queued for AI
            // processing → AI is working on it
            // completed  → processed image ready
            // failed     → AI failed, original shown as fallback
            $table->enum('ai_status', ['pending', 'processing', 'completed', 'failed'])
                  ->default('pending');

            // True once thumbnail is ready — frontend uses this
            // to show image vs skeleton loader
            $table->boolean('is_preview_ready')->default(false);

            // Soft hide a page without deleting it
            $table->boolean('is_visible')->default(true);

            // Only created_at needed — pages don't get "updated"
            // they get replaced via the AI pipeline
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pages');
    }
};