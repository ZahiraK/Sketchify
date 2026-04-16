<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // plan, plan_expires_at, stripe_customer_id already exist — skip them
            if (!Schema::hasColumn('users', 'stripe_subscription_id')) {
                $table->string('stripe_subscription_id')->nullable()->after('stripe_customer_id');
            }
            if (!Schema::hasColumn('users', 'payout_email')) {
                $table->string('payout_email')->nullable()->after('stripe_subscription_id');
            }
            if (!Schema::hasColumn('users', 'marketplace_listings_count')) {
                $table->unsignedSmallInteger('marketplace_listings_count')->default(0)->after('payout_email');
            }
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $cols = collect(['stripe_subscription_id', 'payout_email', 'marketplace_listings_count'])
                ->filter(fn($c) => Schema::hasColumn('users', $c))
                ->values()->all();
            if ($cols) $table->dropColumn($cols);
        });
    }
};
