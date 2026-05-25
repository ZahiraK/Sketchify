<?php

namespace App\Services\Marketplace;

class SketchbookPdfBuilder
{
    private const PAGE_W = 842;
    private const PAGE_H = 595;

    /**
     * @param  list<string>  $imagePaths  Absolute paths to JPEG files
     */
    public function build(array $imagePaths, string $outputPath, string $title = 'Sketchbook', string $artist = ''): bool
    {
        $pages = [];

        foreach ($imagePaths as $path) {
            if (!is_readable($path)) {
                continue;
            }

            $ext = strtolower(pathinfo($path, PATHINFO_EXTENSION));
            if (!in_array($ext, ['jpg', 'jpeg'], true)) {
                continue;
            }

            $data = file_get_contents($path);
            if ($data === false) {
                continue;
            }

            $dims = $this->jpegDimensions($data);
            if (!$dims) {
                continue;
            }

            [$imgW, $imgH] = $dims;
            $scale = min(self::PAGE_W / $imgW, self::PAGE_H / $imgH);
            $drawW = round($imgW * $scale, 2);
            $drawH = round($imgH * $scale, 2);
            $x = round((self::PAGE_W - $drawW) / 2, 2);
            $y = round((self::PAGE_H - $drawH) / 2, 2);

            $pages[] = [
                'width'  => $imgW,
                'height' => $imgH,
                'data'   => $data,
                'draw_w' => $drawW,
                'draw_h' => $drawH,
                'x'      => $x,
                'y'      => $y,
            ];
        }

        if ($pages === []) {
            return $this->buildTextPdf(
                $outputPath,
                $title,
                $artist,
                'This sketchbook has no downloadable page images yet.'
            );
        }

        $dir = dirname($outputPath);
        if (!is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        $objects = [];
        $pageRefs = [];
        $nextId = 3;

        foreach ($pages as $page) {
            $pageId = $nextId++;
            $contentId = $nextId++;
            $imageId = $nextId++;

            $content = sprintf(
                "q\n%.2F 0 0 %.2F %.2F %.2F cm\n/Im%d Do\nQ\n",
                $page['draw_w'],
                $page['draw_h'],
                $page['x'],
                $page['y'],
                $imageId
            );

            $objects[$contentId] = "<< /Length " . strlen($content) . " >>\nstream\n{$content}\nendstream";
            $objects[$imageId] = "<< /Type /XObject /Subtype /Image /Width {$page['width']} /Height {$page['height']} "
                . "/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " . strlen($page['data'])
                . " >>\nstream\n{$page['data']}\nendstream";
            $objects[$pageId] = "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " . self::PAGE_W . ' ' . self::PAGE_H . "] "
                . "/Resources << /XObject << /Im{$imageId} {$imageId} 0 R >> >> /Contents {$contentId} 0 R >>";
            $pageRefs[] = "{$pageId} 0 R";
        }

        $objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
        $objects[2] = '<< /Type /Pages /Kids [' . implode(' ', $pageRefs) . '] /Count ' . count($pageRefs) . ' >>';

        ksort($objects);
        $pdf = "%PDF-1.4\n";
        $offsets = [0];

        foreach ($objects as $id => $body) {
            $offsets[$id] = strlen($pdf);
            $pdf .= "{$id} 0 obj\n{$body}\nendobj\n";
        }

        $xrefPos = strlen($pdf);
        $maxId = max(array_keys($objects));
        $pdf .= "xref\n0 " . ($maxId + 1) . "\n";
        $pdf .= "0000000000 65535 f \n";
        for ($i = 1; $i <= $maxId; $i++) {
            $pdf .= sprintf("%010d 00000 n \n", $offsets[$i] ?? 0);
        }
        $pdf .= "trailer\n<< /Size " . ($maxId + 1) . " /Root 1 0 R >>\nstartxref\n{$xrefPos}\n%%EOF";

        return file_put_contents($outputPath, $pdf) !== false;
    }

    public function buildTextPdf(string $outputPath, string $title, string $artist, string $message): bool
    {
        $dir = dirname($outputPath);
        if (!is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        $lines = array_filter([
            $title,
            $artist !== '' ? "by {$artist}" : null,
            '',
            $message,
            '',
            'Downloaded from Sketchify',
        ]);

        $y = 520;
        $stream = "BT\n/F1 18 Tf\n";
        foreach ($lines as $line) {
            $safe = $this->escapePdfText($line);
            $stream .= "50 {$y} Td\n({$safe}) Tj\n0 -28 Td\n";
            $y -= 28;
        }
        $stream .= "ET";

        $pdf = <<<PDF
%%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792]
/Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length %s >> stream
%s
endstream endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000300 00000 n 
0000000500 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
580
%%EOF
PDF;

        $content = sprintf($pdf, strlen($stream), $stream);

        return file_put_contents($outputPath, $content) !== false;
    }

    /** @return array{0:int,1:int}|null */
    private function jpegDimensions(string $data): ?array
    {
        if (strlen($data) < 10 || !str_starts_with($data, "\xFF\xD8")) {
            return null;
        }

        $i = 2;
        $len = strlen($data);

        while ($i < $len - 8) {
            if ($data[$i] !== "\xFF") {
                $i++;
                continue;
            }

            $marker = ord($data[$i + 1]);
            if (in_array($marker, [0xC0, 0xC1, 0xC2, 0xC3, 0xC9, 0xCA, 0xCB], true)) {
                $height = (ord($data[$i + 5]) << 8) + ord($data[$i + 6]);
                $width  = (ord($data[$i + 7]) << 8) + ord($data[$i + 8]);

                return [$width, $height];
            }

            $segmentLength = (ord($data[$i + 2]) << 8) + ord($data[$i + 3]);
            if ($segmentLength < 2) {
                break;
            }
            $i += 2 + $segmentLength;
        }

        return null;
    }

    private function escapePdfText(string $text): string
    {
        return str_replace(['\\', '(', ')'], ['\\\\', '\\(', '\\)'], $text);
    }
}
