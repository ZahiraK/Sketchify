<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

// Find Aya — the real registered user (not seeded artists)
$users = App\Models\User::where('is_artist', true)->orderBy('id', 'desc')->take(5)->get();
$output = "Most recent 5 users:\n";
foreach ($users as $u) {
    $output .= "\nID: {$u->id}\n";
    $output .= "Username: {$u->username}\n";
    $output .= "Display name: {$u->display_name}\n";
    $output .= "Avatar: " . var_export($u->avatar_url, true) . "\n";
}

// Check storage/app/public/avatars
$avatarFiles = glob(storage_path('app/public/avatars/*'));
$output .= "\nFiles in storage/app/public/avatars:\n";
foreach ($avatarFiles as $f) {
    $output .= "  " . basename($f) . "\n";
}

file_put_contents('debug_user.txt', $output);
echo "Done";
