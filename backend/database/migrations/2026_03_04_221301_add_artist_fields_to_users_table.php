<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up()
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('display_name')->nullable()->after('username');
            $table->string('location')->nullable()->after('display_name');
            $table->string('studio_name')->nullable()->after('social_links');
            $table->string('brand_color')->default('#6366F1')->after('studio_name');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['display_name', 'location', 'studio_name', 'brand_color']);
        });
    }
};
