<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use App\Models\Follow;

$user = User::first();
Auth::login($user);

$controller = new App\Http\Controllers\Api\LandingController();
$response = $controller->index(request());
$data = json_decode($response->getContent(), true);

echo "--- API Response debug ---\n";
if (isset($data['recommendedForUser'])) {
    foreach ($data['recommendedForUser'] as $artist) {
        echo "Raw Artist Data: " . json_encode($artist) . "\n";
    }
} else {
    echo "NO RECOMMENDATIONS\n";
}
