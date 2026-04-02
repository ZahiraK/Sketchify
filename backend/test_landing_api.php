<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use App\Models\Follow;

$user = User::first();
if (!$user) {
    echo "No users found\n";
    exit;
}

Auth::login($user);

$controller = new App\Http\Controllers\Api\LandingController();
$response = $controller->index(request());
$data = json_decode($response->getContent(), true);

if (isset($data['recommendedForUser'])) {
    foreach ($data['recommendedForUser'] as $artist) {
        echo "Artist ID: {$artist['id']}, Name: {$artist['name']}, Username: [" . ($artist['username'] ?? 'UNDEFINED') . "]\n";
    }
} else {
    echo "No recommendations found in response\n";
}
