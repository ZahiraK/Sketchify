<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sketchbooks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');

            // Basic Info
            $table->string('title', 100);
            $table->text('description')->nullable();

            // Cover — image URL from S3 OR a fallback hex color
            $table->string('cover_image_url', 255)->nullable();
            $table->string('cover_color', 7)->default('#3B82F6');

            // Physical Metadata
            $table->string('paper_brand', 50)->nullable();
            $table->string('paper_format', 20)->nullable();
            $table->string('paper_type', 50)->nullable();

            // Technique tags stored as JSON array e.g. ["Watercolor", "Ink"]
            $table->json('technique_tags')->nullable();

            // Category for the filter tabs in My Collection UI
            // personal | professional | completed | NULL = uncategorized (shows in All Works)
            $table->enum('category', ['personal', 'professional', 'completed'])->nullable();

            // Archive — removes from main list without deleting
            $table->boolean('is_archived')->default(false);

            // Tracks when user last opened this sketchbook
            // Used for "Sort by Recently Opened" in the UI
            $table->timestamp('last_opened_at')->nullable();

            // Sale & Licensing
            $table->boolean('is_for_sale')->default(false);
            $table->decimal('price', 10, 2)->nullable();
            $table->enum('license_type', ['personal', 'commercial'])->default('personal');

            // Visibility
            $table->enum('visibility', ['public', 'private', 'unlisted'])->default('private');

            // Stats
            $table->unsignedBigInteger('views_count')->default(0);
            $table->unsignedBigInteger('likes_count')->default(0);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sketchbooks');
    }
};