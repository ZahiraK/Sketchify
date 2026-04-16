<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('purchases', function (Blueprint $table) {
            $table->id();
            $table->foreignId('buyer_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('sketchbook_id')->constrained('sketchbooks')->cascadeOnDelete();
            $table->foreignId('artist_id')->constrained('users')->cascadeOnDelete();
            $table->enum('license_type', ['personal', 'commercial']);
            $table->decimal('amount_paid', 8, 2);                  // USD paid by buyer
            $table->char('currency', 3)->default('usd');
            $table->unsignedSmallInteger('platform_fee_pct');       // 15 or 20
            $table->decimal('artist_share', 8, 2);                 // amount after fee
            $table->string('stripe_payment_id')->nullable();
            $table->string('stripe_session_id')->nullable()->index();
            $table->string('download_token', 64)->unique()->nullable();
            $table->timestamp('token_expires_at')->nullable();
            $table->timestamp('downloaded_at')->nullable();
            $table->enum('status', ['pending', 'completed', 'refunded'])->default('pending');
            $table->timestamps();

            // A buyer can only purchase a specific license for a sketchbook once
            $table->unique(['buyer_id', 'sketchbook_id', 'license_type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('purchases');
    }
};
