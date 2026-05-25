<?php

namespace App\Services\Marketplace;

use App\Models\Purchase;

class LicensePdfBuilder
{
    private const PAGE_W = 612;
    private const PAGE_H = 792;
    private const MARGIN = 48;

    private const BRAND = [0.435, 0.388, 1.000];   // #6F63FF
    private const INK   = [0.059, 0.090, 0.165];   // #0F172A
    private const MUTED = [0.533, 0.584, 0.651];   // #8895A6
    private const COMM  = [0.086, 0.639, 0.290];   // #16A34A
    private const RED   = [0.647, 0.188, 0.188];
    private const BG    = [0.973, 0.980, 0.988];

    public function build(Purchase $purchase, string $outputPath): bool
    {
        $purchase->loadMissing(['buyer', 'artist', 'sketchbook']);

        $dir = dirname($outputPath);
        if (!is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        $stream = $this->buildStream($this->buildData($purchase));

        return file_put_contents($outputPath, $this->wrapPdf($stream)) !== false;
    }

    /** @return array<string, mixed> */
    private function buildData(Purchase $purchase): array
    {
        $commercial = $purchase->license_type === 'commercial';

        return [
            'license_id'    => sprintf('SKF-%06d', $purchase->id),
            'buyer_name'    => $purchase->buyer->display_name ?: $purchase->buyer->username,
            'artist_name'   => $purchase->artist->display_name ?: $purchase->artist->username,
            'title'         => $purchase->sketchbook->title,
            'license_label' => $commercial ? 'Commercial Use License' : 'Personal Use License',
            'license_short' => $commercial ? 'COMMERCIAL' : 'PERSONAL',
            'purchase_date' => $purchase->created_at?->format('F j, Y') ?? now()->format('F j, Y'),
            'amount'        => number_format((float) $purchase->amount_paid, 2) . ' ' . strtoupper($purchase->currency ?: 'MAD'),
            'commercial'    => $commercial,
            'permitted'     => $commercial
                ? [
                    'Reference in paid client work and professional projects',
                    'Use in advertising, marketing, and commercial productions',
                    'Internal business and portfolio presentation',
                ]
                : [
                    'Personal viewing, study, and inspiration',
                    'Non-commercial fan art and personal practice',
                    'Offline personal archive of purchased files',
                ],
            'restrictions'  => $commercial
                ? [
                    'No resale or redistribution of raw source files',
                    'No sublicensing to third parties',
                    'Artist retains copyright; buyer receives usage rights only',
                ]
                : [
                    'No commercial or client work',
                    'No resale or redistribution of source files',
                    'Artist retains copyright; buyer receives personal usage rights only',
                ],
        ];
    }

    /** @param array<string, mixed> $d */
    private function buildStream(array $d): string
    {
        $s = '';
        $accent = $d['commercial'] ? self::COMM : self::BRAND;

        // Background
        $this->rectFill($s, 0, 0, self::PAGE_W, self::PAGE_H, self::BG);

        // Header
        $this->rectFill($s, 0, 736, self::PAGE_W, 56, self::BRAND);
        $this->write($s, self::MARGIN, 768, 'SKETCHIFY', 'F2', 22, [1, 1, 1]);
        $this->write($s, self::MARGIN, 750, 'Official License Certificate', 'F1', 10, [0.92, 0.92, 1]);
        $this->write($s, 420, 762, 'License ID', 'F1', 8, [0.85, 0.85, 1]);
        $this->write($s, 420, 748, $d['license_id'], 'F2', 12, [1, 1, 1]);

        // Card
        $cardX = 36;
        $cardY = 88;
        $cardW = 540;
        $cardH = 632;
        $this->rectFill($s, $cardX, $cardY, $cardW, $cardH, [1, 1, 1]);
        $this->rectStroke($s, $cardX, $cardY, $cardW, $cardH, self::BRAND, 1.2);
        $this->rectFill($s, $cardX, $cardY + $cardH - 8, $cardW, 8, $accent);

        $y = $cardY + $cardH - 36;

        // Badge + title
        $this->rectFill($s, 52, $y - 14, 108, 20, $accent, 0.15);
        $this->rectStroke($s, 52, $y - 14, 108, 20, $accent, 0.5);
        $this->write($s, 62, $y - 6, $d['license_short'], 'F2', 8, $accent);
        $y -= 34;

        $this->write($s, 52, $y, 'Certificate of License', 'F2', 18, self::INK);
        $y -= 22;
        $this->write($s, 52, $y, 'This document verifies your authorized usage rights for the work listed below.', 'F1', 10, self::MUTED);
        $y -= 18;
        $this->rule($s, 52, $y, 556);
        $y -= 22;

        // Info grid
        $y = $this->infoRow($s, 52, 310, $y, 'Licensed to', $d['buyer_name'], 'Artist', $d['artist_name']);
        $y = $this->infoRow($s, 52, 310, $y, 'Licensed work', $d['title'], null, null, true);
        $y = $this->infoRow($s, 52, 310, $y, 'License type', $d['license_label'], 'Purchase date', $d['purchase_date']);
        $y = $this->infoRow($s, 52, 310, $y, 'Amount paid', $d['amount'], 'Issued by', 'Sketchify Marketplace');
        $y -= 6;
        $this->rule($s, 52, $y, 556);
        $y -= 24;

        // Terms — full width, stacked (no cramped two-column)
        $y = $this->termsBlock($s, 52, $y, 'PERMITTED USES', $d['permitted'], $accent);
        $y -= 10;
        $y = $this->termsBlock($s, 52, $y, 'RESTRICTIONS', $d['restrictions'], self::RED);
        $y -= 8;

        // Footer band — short lines, fixed spacing (no wrap overlap)
        $footerH = 68;
        $this->rectFill($s, $cardX, $cardY, $cardW, $footerH, self::BG);
        $this->rule($s, 52, $cardY + $footerH - 6, 556);
        $this->write($s, 52, $cardY + 48, 'Verify at sketchify.com', 'F1', 9, self::MUTED);
        $this->write($s, 52, $cardY + 32, 'Keep this certificate for your records.', 'F1', 9, self::MUTED);
        $this->write($s, 52, $cardY + 14, '(c) ' . date('Y') . ' Sketchify. All artwork copyright remains with the artist.', 'F1', 8, [0.698, 0.741, 0.780], 88);

        return $s;
    }

    private function infoRow(string &$s, float $leftX, float $rightX, float $y, string $l1, string $v1, ?string $l2, ?string $v2, bool $wide = false): float
    {
        $this->write($s, $leftX, $y, strtoupper($l1), 'F2', 7, self::MUTED);
        $this->write($s, $leftX, $y - 14, $v1, $wide ? 'F2' : 'F1', $wide ? 12 : 10, self::INK, $wide ? 70 : 34);

        if ($l2 !== null && $v2 !== null) {
            $this->write($s, $rightX, $y, strtoupper($l2), 'F2', 7, self::MUTED);
            $this->write($s, $rightX, $y - 14, $v2, 'F1', 10, self::INK, 34);
        }

        return $y - 38;
    }

    /** @param list<string> $items */
    private function termsBlock(string &$s, float $x, float $y, string $title, array $items, array $color): float
    {
        $this->rectFill($s, $x, $y - 3, 3, 12, $color);
        $this->write($s, $x + 10, $y, $title, 'F2', 9, $color);
        $y -= 20;

        foreach ($items as $item) {
            $lines = $this->wrapText($item, 90);
            foreach ($lines as $i => $line) {
                if ($i === 0) {
                    $this->rectFill($s, $x + 2, $y + 2, 3, 3, $color);
                }
                $this->write($s, $x + 12, $y, $line, 'F1', 9, self::INK, 90);
                $y -= 14;
            }
            $y -= 4;
        }

        return $y;
    }

    private function wrapPdf(string $stream): string
    {
        $objects = [
            1 => '<< /Type /Catalog /Pages 2 0 R >>',
            2 => '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
            3 => '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>',
            4 => '<< /Length ' . strlen($stream) . " >>\nstream\n" . $stream . "\nendstream",
            5 => '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
            6 => '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
        ];

        $pdf = "%PDF-1.4\n";
        $offsets = [0];
        foreach ($objects as $id => $body) {
            $offsets[$id] = strlen($pdf);
            $pdf .= "{$id} 0 obj\n{$body}\nendobj\n";
        }

        $xref = strlen($pdf);
        $pdf .= "xref\n0 7\n0000000000 65535 f \n";
        for ($i = 1; $i <= 6; $i++) {
            $pdf .= sprintf("%010d 00000 n \n", $offsets[$i]);
        }
        $pdf .= "trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n{$xref}\n%%EOF";

        return $pdf;
    }

    /** @param array{0: float, 1: float, 2: float} $rgb */
    private function rectFill(string &$s, float $x, float $y, float $w, float $h, array $rgb, ?float $alpha = null): void
    {
        [$r, $g, $b] = $rgb;
        if ($alpha !== null) {
            $r = $r * $alpha + (1 - $alpha);
            $g = $g * $alpha + (1 - $alpha);
            $b = $b * $alpha + (1 - $alpha);
        }
        $s .= $this->num($r) . ' ' . $this->num($g) . ' ' . $this->num($b) . " rg\n";
        $s .= $this->num($x) . ' ' . $this->num($y) . ' ' . $this->num($w) . ' ' . $this->num($h) . " re\nf\n";
    }

    /** @param array{0: float, 1: float, 2: float} $rgb */
    private function rectStroke(string &$s, float $x, float $y, float $w, float $h, array $rgb, float $width): void
    {
        [$r, $g, $b] = $rgb;
        $s .= $this->num($r) . ' ' . $this->num($g) . ' ' . $this->num($b) . " RG\n";
        $s .= $this->num($width) . " w\n";
        $s .= $this->num($x) . ' ' . $this->num($y) . ' ' . $this->num($w) . ' ' . $this->num($h) . " re\nS\n";
    }

    private function rule(string &$s, float $x1, float $y, float $x2): void
    {
        $s .= "0.878 0.902 0.929 RG\n0.5 w\n";
        $s .= $this->num($x1) . ' ' . $this->num($y) . " m\n";
        $s .= $this->num($x2) . ' ' . $this->num($y) . " l\nS\n";
    }

    /** @param array{0: float, 1: float, 2: float} $rgb */
    private function write(string &$s, float $x, float $y, string $text, string $font, int $size, array $rgb, int $maxChars = 52): void
    {
        $lines = $this->wrapText($this->sanitize($text), $maxChars);
        [$r, $g, $b] = $rgb;

        foreach ($lines as $i => $line) {
            $lineY = $y - ($i * ($size + 3));
            $safe = $this->escapePdfText($line);
            $s .= $this->num($r) . ' ' . $this->num($g) . ' ' . $this->num($b) . " rg\n";
            $s .= "BT\n/{$font} {$size} Tf\n";
            $s .= '1 0 0 1 ' . $this->num($x) . ' ' . $this->num($lineY) . " Tm\n";
            $s .= '(' . $safe . ") Tj\nET\n";
        }
    }

    private function sanitize(string $text): string
    {
        $text = str_replace(['©', '·', '…', '—'], ['(c)', '-', '...', '-'], $text);

        return preg_replace('/[^\x20-\x7E]/', '', $text) ?? $text;
    }

    private function num(float $n): string
    {
        return rtrim(rtrim(sprintf('%.2F', $n), '0'), '.');
    }

    /** @return list<string> */
    private function wrapText(string $text, int $maxChars): array
    {
        $words = preg_split('/\s+/', trim($text)) ?: [];
        $lines = [];
        $current = '';

        foreach ($words as $word) {
            $next = $current === '' ? $word : $current . ' ' . $word;
            if (strlen($next) > $maxChars && $current !== '') {
                $lines[] = $current;
                $current = $word;
            } else {
                $current = $next;
            }
        }

        if ($current !== '') {
            $lines[] = $current;
        }

        return $lines ?: [''];
    }

    private function escapePdfText(string $text): string
    {
        return str_replace(['\\', '(', ')'], ['\\\\', '\\(', '\\)'], $text);
    }
}
