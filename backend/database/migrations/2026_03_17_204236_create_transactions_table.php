<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('buyer_id')->constrained('users');
            $table->foreignId('seller_id')->constrained('users');
            $table->foreignId('sketchbook_id')->constrained();
            $table->string('stripe_payment_id', 255);
            $table->decimal('amount_total', 10, 2);
            $table->decimal('amount_artist', 10, 2);
            $table->decimal('amount_platform', 10, 2);
            $table->enum('status', ['pending', 'completed', 'refunded', 'failed'])
                  ->default('pending');
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transactions');
    }
};