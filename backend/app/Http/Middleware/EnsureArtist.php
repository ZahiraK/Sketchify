<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureArtist
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (!$user || !$user->is_artist) {
            return response()->json([
                'message' => 'Artist account required.',
            ], 403);
        }

        return $next($request);
    }
}
