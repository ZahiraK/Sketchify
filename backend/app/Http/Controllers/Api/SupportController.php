<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use App\Support\PlatformSettings;

class SupportController extends Controller
{
    /**
     * POST /api/artist/support
     * Sends a support email from the artist to the Sketchify team.
     * Uses MAIL_FROM_ADDRESS from .env as the recipient.
     */
    public function send(Request $request)
    {
        return $this->submit($request);
    }

    /**
     * Alias for legacy route name.
     */
    public function contact(Request $request)
    {
        return $this->send($request);
    }

    private function submit(Request $request)
    {
        $request->validate([
            'subject' => 'required|string|max:150',
            'message' => 'required|string|min:10|max:2000',
        ]);

        $user = $request->user();

        if (PlatformSettings::adminEmailsEnabled()) {
            Mail::send([], [], function ($mail) use ($request, $user) {
            $mail
                ->to(config('mail.from.address'))
                ->replyTo($user->email, $user->display_name ?? $user->username)
                ->subject("[Support] {$request->subject}")
                ->html("
                    <div style='font-family:sans-serif; max-width:600px; margin:0 auto;'>
                        <div style='background:#6366F1; padding:24px; border-radius:12px 12px 0 0;'>
                            <h1 style='color:#fff; margin:0; font-size:20px;'>New Support Request</h1>
                            <p style='color:#E0E7FF; margin:4px 0 0; font-size:13px;'>Sketchify Artist Studio</p>
                        </div>
                        <div style='background:#fff; padding:24px; border:1px solid #E2E8F0; border-top:none;'>
                            <table style='width:100%; border-collapse:collapse; margin-bottom:20px;'>
                                <tr>
                                    <td style='padding:8px 12px; font-weight:600; color:#64748B; font-size:12px; width:120px;'>FROM</td>
                                    <td style='padding:8px 12px; color:#0F172A; font-size:13px;'>
                                        {$user->display_name} (@{$user->username})
                                    </td>
                                </tr>
                                <tr style='background:#F8FAFC;'>
                                    <td style='padding:8px 12px; font-weight:600; color:#64748B; font-size:12px;'>EMAIL</td>
                                    <td style='padding:8px 12px; color:#0F172A; font-size:13px;'>{$user->email}</td>
                                </tr>
                                <tr>
                                    <td style='padding:8px 12px; font-weight:600; color:#64748B; font-size:12px;'>SUBJECT</td>
                                    <td style='padding:8px 12px; color:#0F172A; font-size:13px; font-weight:600;'>
                                        {$request->subject}
                                    </td>
                                </tr>
                            </table>
                            <div style='background:#F8FAFC; border-radius:8px; padding:16px; border-left:3px solid #6366F1;'>
                                <p style='margin:0; color:#0F172A; font-size:13px; line-height:1.7;'>
                                    " . nl2br(e($request->message)) . "
                                </p>
                            </div>
                            <p style='color:#94A3B8; font-size:11px; margin-top:20px; margin-bottom:0;'>
                                User ID: {$user->id} · Sent from Sketchify Studio
                            </p>
                        </div>
                    </div>
                ");
        });
        }

        return response()->json([
            'message' => "Support request sent. We'll get back to you within 24 hours.",
        ]);
    }
}
