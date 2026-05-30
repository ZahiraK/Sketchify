<?php

namespace App\Http\Middleware;

use App\Support\PlatformSettings;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckMaintenanceMode
{
    /** @var string[] */
    private array $except = [
        'api/login',
        'api/register',
        'api/social-login',
        'api/forgot-password',
        'api/reset-password',
        'api/verify-email',
        'api/resend-verification',
        'api/platform/status',
        'up',
    ];

    public function handle(Request $request, Closure $next): Response
    {
        if (!PlatformSettings::isOn('maintenance_mode')) {
            return $next($request);
        }

        $path = trim($request->path(), '/');
        foreach ($this->except as $route) {
            if ($path === $route || str_starts_with($path, $route . '/')) {
                return $next($request);
            }
        }

        $user = $request->user();
        if ($user?->is_admin) {
            return $next($request);
        }

        return response()->json([
            'message' => 'Sketchify is under maintenance. Please try again later.',
            'maintenance_mode' => true,
        ], 503);
    }
}
