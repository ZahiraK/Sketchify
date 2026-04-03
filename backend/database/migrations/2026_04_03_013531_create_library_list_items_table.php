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
        Schema::create('library_list_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('library_list_id')->constrained()->cascadeOnDelete();
            $table->foreignId('sketchbook_id')->constrained()->cascadeOnDelete();
            $table->timestamps();

            $table->unique(['library_list_id', 'sketchbook_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('library_list_items');
    }
};
