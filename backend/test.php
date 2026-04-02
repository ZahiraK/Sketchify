<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

try {
    $request = \Illuminate\Http\Request::create('/api/follow/2/toggle', 'POST');
    $request->setUserResolver(function() { return \App\Models\User::first(); });
    app()->make('App\Http\Controllers\Api\ProfileController')->toggleFollowById($request, 2);
    file_put_contents('test_error.txt', "Success!");
} catch (\Exception $e) {
    file_put_contents('test_error.txt', "Error: " . $e->getMessage());
}
