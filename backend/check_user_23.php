<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$user = App\Models\User::find(23);
if ($user) {
    echo "ID: " . $user->id . "\n";
    echo "Username: " . $user->username . "\n";
    echo "Avatar: [" . $user->avatar_url . "]\n";
} else {
    echo "User 23 not found\n";
}
