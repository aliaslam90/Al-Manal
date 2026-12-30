<?php
declare(strict_types=1);
// A small PDF writer: clinic logo, a title, and label/value rows on A4 pages.

function pdf_text(string $s): string {
    // The built-in PDF fonts only hold Latin letters. The email body always has the original text.
    if (preg_match('/(?!\p{Latin})\p{L}/u', $s)) return '(Not in English letters. Please see the email text.)';
    $out = @iconv('UTF-8', 'Windows-1252//TRANSLIT', $s);
    return $out === false ? (string) preg_replace('/[^\x20-\x7E\n]/', '?', $s) : $out;
}
function pdf_width(string $s, float $size): float {
    static $w = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
    $sum = 0;
    foreach (str_split($s) as $c) $sum += $w[ord($c) - 32] ?? 600;
    return $sum * $size / 1000;
}
function pdf_wrap(string $text, float $size, float $max): array {
    $lines = [];
    foreach (explode("\n", str_replace(["\r\n", "\r", "\t"], ["\n", "\n", ' '], $text)) as $paragraph) {
        $line = '';
        foreach (explode(' ', $paragraph) as $word) {
            $try = $line === '' ? $word : "$line $word";
            if ($try === '' || pdf_width($try, $size) <= $max) { $line = $try; continue; }
            if ($line !== '') $lines[] = $line;
            while (strlen($word) > 1 && pdf_width($word, $size) > $max) {
                $n = strlen($word);
                while ($n > 1 && pdf_width(substr($word, 0, $n), $size) > $max) $n--;
                $lines[] = substr($word, 0, $n);
                $word = substr($word, $n);
            }
            $line = $word;
        }
        $lines[] = $line;
    }
    return $lines;
}
function make_pdf(string $title, array $rows): string {
    $put = fn(string $font, float $size, float $x, float $y, string $s, string $rgb): string =>
        sprintf("BT /%s %.1F Tf %s rg %.2F %.2F Td (%s) Tj ET\n", $font, $size, $rgb, $x, $y, strtr($s, ['\\' => '\\\\', '(' => '\\(', ')' => '\\)']));
    $navy = '0.055 0.09 0.573'; $grey = '0.42 0.44 0.52'; $black = '0.08 0.08 0.12'; $gold = '0.824 0.706 0.275';
    $logo = file_get_contents(__DIR__ . '/logo.jpg');
    [$lw, $lh] = getimagesizefromstring($logo);
    $w = 128; $h = $w * $lh / $lw;
    $pages = []; $page = sprintf("q %.2F 0 0 %.2F 50 %.2F cm /Logo Do Q\n", $w, $h, 800 - $h);
    $y = 800 - $h - 34;
    $page .= $put('F2', 20, 50, $y, pdf_text($title), $navy);
    $y -= 14;
    $page .= "$gold RG 2 w 50 $y m 545 $y l S\n";
    $y -= 28;
    foreach ($rows as $label => $value) {
        if ($y < 90) { $pages[] = $page; $page = ''; $y = 790; }
        $page .= $put('F2', 10, 50, $y, pdf_text($label), $grey);
        foreach (pdf_wrap(pdf_text($value === '' ? '-' : $value), 11.5, 355) as $line) {
            if ($y < 70) { $pages[] = $page; $page = ''; $y = 790; }
            $page .= $put('F1', 11.5, 185, $y, $line, $black);
            $y -= 16;
        }
        $y -= 10;
    }
    $pages[] = $page;
    $objects = [1 => '<< /Type /Catalog /Pages 2 0 R >>', 2 => '',
        3 => '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
        4 => '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
        5 => "<< /Type /XObject /Subtype /Image /Width $lw /Height $lh /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " . strlen($logo) . " >>\nstream\n$logo\nendstream"];
    $kids = [];
    foreach ($pages as $i => $content) {
        $content .= $put('F1', 9, 50, 36, 'Al Manal Dental Center  |  +971 2 556 9213  |  almanalclinic.ae', $grey) . $put('F1', 9, 500, 36, 'Page ' . ($i + 1), $grey);
        $n = count($objects) + 1; $kids[] = "$n 0 R";
        $objects[$n] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject << /Logo 5 0 R >> >> /Contents ' . ($n + 1) . ' 0 R >>';
        $objects[$n + 1] = '<< /Length ' . strlen($content) . " >>\nstream\n$content\nendstream";
    }
    $objects[2] = '<< /Type /Pages /Count ' . count($kids) . ' /Kids [' . implode(' ', $kids) . '] >>';
    $pdf = "%PDF-1.4\n%\xE2\xE3\xCF\xD3\n"; $offsets = '';
    foreach ($objects as $n => $body) { $offsets .= sprintf("%010d 00000 n \n", strlen($pdf)); $pdf .= "$n 0 obj\n$body\nendobj\n"; }
    $size = count($objects) + 1; $start = strlen($pdf);
    return $pdf . "xref\n0 $size\n0000000000 65535 f \n{$offsets}trailer\n<< /Size $size /Root 1 0 R >>\nstartxref\n$start\n%%EOF\n";
}
