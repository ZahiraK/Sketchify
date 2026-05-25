<?php

namespace App\Mail;

use App\Models\Purchase;
use App\Models\Sketchbook;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class PurchaseConfirmed extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public readonly Purchase   $purchase,
        public readonly Sketchbook $sketchbook,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Your download is ready — {$this->sketchbook->title}",
        );
    }

    public function content(): Content
    {
        $downloadBase = config('app.url') . '/api/download/' . $this->purchase->download_token;
        $pdfUrl       = $downloadBase . '?format=pdf';
        $zipUrl       = $downloadBase . '?format=zip';
        $licenseUrl   = $downloadBase . '?format=license';
        $expiresAt    = $this->purchase->token_expires_at?->format('F j, Y \a\t g:i A');
        $licenseLabel = ucfirst($this->purchase->license_type) . ' License';
        $amountPaid   = number_format((float) $this->purchase->amount_paid, 2) . ' ' . strtoupper($this->purchase->currency ?: 'MAD');

        return new Content(
            htmlString: <<<HTML
            <!DOCTYPE html>
            <html>
            <head><meta charset="UTF-8"><title>Your download is ready</title></head>
            <body style="margin:0;padding:0;font-family:sans-serif;background:#f6f7f9">
              <div style="max-width:560px;margin:40px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08)">
                <div style="background:#0f172a;padding:28px 32px">
                  <h1 style="color:#fff;font-size:20px;margin:0">Sketchify</h1>
                  <p style="color:rgba(255,255,255,.5);font-size:12px;margin:4px 0 0">Your purchase is confirmed</p>
                </div>
                <div style="padding:32px">
                  <h2 style="font-size:18px;color:#0f172a;margin:0 0 6px">{$this->sketchbook->title}</h2>
                  <p style="font-size:13px;color:#8895a6;margin:0 0 24px">{$licenseLabel}</p>
                  <p style="font-size:14px;color:#374151;margin:0 0 24px">
                    Your download is ready. Click the buttons below to save your files.
                    Links expire on <strong>{$expiresAt}</strong>.
                  </p>
                  <a href="{$pdfUrl}" style="display:inline-block;background:#0f172a;color:#fff;padding:12px 24px;border-radius:10px;text-decoration:none;font-weight:600;font-size:14px;margin-right:12px">⬇ Download PDF</a>
                  <a href="{$zipUrl}" style="display:inline-block;background:#f1f5f9;color:#0f172a;padding:12px 24px;border-radius:10px;text-decoration:none;font-weight:600;font-size:14px;margin-right:12px">⬇ Download ZIP</a>
                  <a href="{$licenseUrl}" style="display:inline-block;background:#eef2ff;color:#4338ca;padding:12px 24px;border-radius:10px;text-decoration:none;font-weight:600;font-size:14px">⬇ License Certificate</a>
                  <hr style="border:none;border-top:1px solid #f1f5f9;margin:32px 0">
                  <p style="font-size:11px;color:#8895a6;margin:0">
                    If your links expire, visit <a href="https://sketchify.com/account/purchases" style="color:#6366f1">My Purchases</a> to re-request them.
                    Amount paid: <strong>{$amountPaid}</strong>
                  </p>
                </div>
              </div>
            </body>
            </html>
            HTML,
        );
    }
}
