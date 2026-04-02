<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;

$nullCount = User::whereNull('username')->count();
echo "Total users with NULL username: " . $nullCount . PHP_EOL;

if ($nullCount > 0) {
    $users = User::whereNull('username')->get();
    foreach ($users as $u) {
        echo "User ID: " . $u->id . " Email: " . $u->email . PHP_EOL;
    }
}
