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
        Schema::create('settings', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->text('value')->nullable();
            $table->timestamps();
        });

        // Seed defaults
        $defaults = [
            'site_name'             => 'Sketchify',
            'maintenance_mode'      => '0',
            'allow_registrations'   => '1',
            'email_notifications'   => '1',
            'commission_pro'        => '15',
            'commission_free'       => '20',
            'auto_approve_listings' => '0',
            'new_listing_alert'     => '1',
            'new_user_alert'        => '1',
            'report_alert'          => '1',
        ];

        foreach ($defaults as $key => $value) {
            \DB::table('settings')->insert([
                'key'        => $key,
                'value'      => $value,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('settings');
    }
};
