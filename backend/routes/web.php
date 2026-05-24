<?php

use App\Http\Controllers\MockCheckoutController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

// Dev mock checkout routes (Stripe unset or local environment)
Route::get('/mock/marketplace/success', [MockCheckoutController::class, 'marketplaceSuccess'])
    ->name('marketplace.mock-success');

Route::get('/mock/pro/success', [MockCheckoutController::class, 'proSuccess'])
    ->name('pro.mock-success');
