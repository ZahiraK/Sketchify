<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\DB;

// Fix ALL users that have 'Aya' in their name/username
$users = DB::table('users')
    ->where('username', 'LIKE', '%Aya%')
    ->orWhere('display_name', 'LIKE', '%Aya%')
    ->get();

$localImg = 'http://localhost:8000/storage/avatars/23/9GY7AxSBpjgYYVA7J6d5QLuSFvR3RlnPiDbiWYfM.webp';

foreach ($users as $u) {
    echo "Updating user {$u->id} ({$u->username})...\n";
    DB::table('users')->where('id', $u->id)->update(['avatar_url' => $localImg]);
}

echo "Done updating Aya users.\n";
