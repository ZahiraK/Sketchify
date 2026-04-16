<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('sketchbooks', function (Blueprint $table) {
            // price_personal / price_commercial replace the old single 'price' column
            // We keep 'price' for backwards compat and add the new split columns
            if (!Schema::hasColumn('sketchbooks', 'price_personal')) {
                $table->decimal('price_personal', 8, 2)->nullable()->after('is_for_sale');
            }
            if (!Schema::hasColumn('sketchbooks', 'price_commercial')) {
                $table->decimal('price_commercial', 8, 2)->nullable()->after('price_personal');
            }
            if (!Schema::hasColumn('sketchbooks', 'marketplace_description')) {
                $table->text('marketplace_description')->nullable()->after('price_commercial');
            }
            if (!Schema::hasColumn('sketchbooks', 'total_sales')) {
                $table->unsignedInteger('total_sales')->default(0)->after('marketplace_description');
            }
            if (!Schema::hasColumn('sketchbooks', 'is_marketplace_boosted')) {
                $table->boolean('is_marketplace_boosted')->default(false)->after('total_sales');
            }
        });
    }

    public function down(): void
    {
        Schema::table('sketchbooks', function (Blueprint $table) {
            $table->dropColumn([
                'price_personal', 'price_commercial',
                'marketplace_description', 'total_sales', 'is_marketplace_boosted',
            ]);
        });
    }
};
