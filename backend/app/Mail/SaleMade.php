<?php

namespace App\Mail;

use App\Models\Purchase;
use App\Models\Sketchbook;
use App\Models\User;
use App\Support\Currency;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class SaleMade extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public readonly Purchase   $purchase,
        public readonly Sketchbook $sketchbook,
        public readonly User       $buyer,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "You made a sale! — {$this->sketchbook->title}",
        );
    }

    public function content(): Content
    {
        $netAmount    = Currency::format((float) $this->purchase->artist_share);
        $licenseLabel = ucfirst($this->purchase->license_type) . ' License';
        $feePct       = $this->purchase->platform_fee_pct;
        $platformFee  = Currency::format((float) $this->purchase->amount_paid - (float) $this->purchase->artist_share);
        $amountPaid   = Currency::format((float) $this->purchase->amount_paid);

        return new Content(
            htmlString: <<<HTML
            <!DOCTYPE html>
            <html>
            <head><meta charset="UTF-8"><title>You made a sale!</title></head>
            <body style="margin:0;padding:0;font-family:sans-serif;background:#f6f7f9">
              <div style="max-width:480px;margin:40px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08)">
                <div style="background:#0f172a;padding:28px 32px">
                  <h1 style="color:#fff;font-size:20px;margin:0">Sketchify</h1>
                  <p style="color:rgba(255,255,255,.5);font-size:12px;margin:4px 0 0">Sales notification</p>
                </div>
                <div style="padding:32px">
                  <div style="font-size:40px;margin-bottom:12px"></div>
                  <h2 style="font-size:18px;color:#0f172a;margin:0 0 4px">You made a sale!</h2>
                  <p style="font-size:13px;color:#8895a6;margin:0 0 24px">{$this->sketchbook->title} &mdash; {$licenseLabel}</p>
                  <table style="width:100%;font-size:13px;border-collapse:collapse">
                    <tr><td style="padding:6px 0;color:#8895a6">Buyer</td><td style="padding:6px 0;color:#0f172a;text-align:right">{$this->buyer->display_name}</td></tr>
                    <tr><td style="padding:6px 0;color:#8895a6">Sale amount</td><td style="padding:6px 0;color:#0f172a;text-align:right">{$amountPaid}</td></tr>
                    <tr><td style="padding:6px 0;color:#8895a6">Platform fee ({$feePct}%)</td><td style="padding:6px 0;color:#ef4444;text-align:right">-{$platformFee}</td></tr>
                    <tr style="border-top:1px solid #f1f5f9"><td style="padding:10px 0;font-weight:700;color:#0f172a">Your earnings</td><td style="padding:10px 0;font-weight:700;color:#22c55e;text-align:right">{$netAmount}</td></tr>
                  </table>
                  <hr style="border:none;border-top:1px solid #f1f5f9;margin:24px 0">
                  <p style="font-size:11px;color:#8895a6;margin:0">
                    Payouts are processed monthly to your payout email. View all your sales in
                    <a href="https://sketchify.com/artist/sales" style="color:#6366f1">Sales Analytics</a>.
                  </p>
                </div>
              </div>
            </body>
            </html>
            HTML,
        );
    }
}
