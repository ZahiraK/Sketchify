<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\DB;

// Use localhost:8000 uniformly
$target = 'http://localhost:8000/';
$variants = ['http://localhost/', 'http://127.0.0.1:8000/', 'http://127.0.0.1/'];

$count = 0;

foreach ($variants as $old) {
    // Fix users avatar_url
    $users = DB::table('users')
        ->whereNotNull('avatar_url')
        ->where('avatar_url', 'LIKE', $old . '%')
        ->get();

    foreach ($users as $u) {
        $fixed = str_replace($old, $target, $u->avatar_url);
        DB::table('users')->where('id', $u->id)->update(['avatar_url' => $fixed]);
        $count++;
    }

    // Fix sketchbooks cover_image_url
    $books = DB::table('sketchbooks')
        ->whereNotNull('cover_image_url')
        ->where('cover_image_url', 'LIKE', $old . '%')
        ->get();

    foreach ($books as $b) {
        $fixed = str_replace($old, $target, $b->cover_image_url);
        DB::table('sketchbooks')->where('id', $b->id)->update(['cover_image_url' => $fixed]);
        $count++;
    }

    // Fix pages
    foreach (['image_url_original', 'image_url_thumbnail', 'display_image'] as $col) {
        try {
            $pages = DB::table('pages')
                ->whereNotNull($col)
                ->where($col, 'LIKE', $old . '%')
                ->get(['id', $col]);
            
            foreach ($pages as $p) {
                $fixed = str_replace($old, $target, $p->$col);
                DB::table('pages')->where('id', $p->id)->update([$col => $fixed]);
                $count++;
            }
        } catch (\Exception $e) {}
    }
}

echo "Done: {$count} records normalized to {$target}";
