<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();

            // Identity & Security
            $table->string('username', 50)->unique(); // ✅ We use username, not name
            $table->string('email', 100)->unique();
            $table->string('password');

            // Roles
            $table->boolean('is_artist')->default(false);
            $table->boolean('is_admin')->default(false);

            // Profile
            $table->text('bio')->nullable();
            $table->string('avatar_url', 255)->nullable();
            $table->json('social_links')->nullable();

            // Monetization (Stripe)
            $table->string('stripe_account_id', 255)->nullable();
            $table->decimal('balance', 10, 2)->default(0.00);
            $table->string('stripe_customer_id', 255)->nullable();
            $table->string('default_payment_method_id', 255)->nullable();

            // Plan & Storage
            $table->enum('account_plan', ['free', 'premium'])->default('free');
            $table->integer('storage_limit_mb')->default(500);
            $table->integer('storage_used_mb')->default(0);

            // Verification
            $table->boolean('is_verified')->default(false);
            $table->timestamps();
        });

        // Keep these required Laravel tables below
        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });
    }
    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('users');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('sessions');
    }
};
