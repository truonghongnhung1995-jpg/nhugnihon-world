# Tạo tệp dữ liệu thứ tự nét từ các file SVG của KanjiVG (CC BY-SA 3.0, https://kanjivg.tagaini.net).
# Kana:  powershell -ExecutionPolicy Bypass -File tools\build-strokes.ps1 -Source <thư mục SVG kana>
# Kanji: powershell -ExecutionPolicy Bypass -File tools\build-strokes.ps1 -Source <thư mục SVG kanji> -Out data\strokes-n5.js -Label "Kanji N5"
# Tải SVG: https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/<mã hex 5 chữ số>.svg
param([Parameter(Mandatory=$true)][string]$Source, [string]$Out = 'data\strokes-kana.js', [string]$Label = 'Hiragana/Katakana')

$root = Split-Path -Parent $PSScriptRoot
$out = Join-Path $root $Out
$map = [ordered]@{}
$bad = @()
Get-ChildItem $Source -Filter '*.svg' | Sort-Object Name | ForEach-Object {
  $code = [Convert]::ToInt32($_.BaseName, 16)
  $ch = [char]$code
  $svg = [IO.File]::ReadAllText($_.FullName, [Text.Encoding]::UTF8)
  $paths = [regex]::Matches($svg, '<path id="kvg:[0-9a-f]+-s(\d+)"[^>]*?\sd="([^"]+)"') |
    Sort-Object { [int]$_.Groups[1].Value } | ForEach-Object { $_.Groups[2].Value }
  $paths = @($paths)
  # Chỉ chấp nhận dữ liệu path hợp lệ (lệnh SVG và số), không nhận gì khác.
  if ($paths.Count -eq 0 -or ($paths | Where-Object { $_ -notmatch '^[MmCcSsLlZzHhVvQqTt0-9.,\-\s]+$' })) { $bad += $ch; return }
  $map["$ch"] = $paths
}
$sb = [Text.StringBuilder]::new()
[void]$sb.AppendLine("/* Dữ liệu thứ tự nét $Label. Nguồn: KanjiVG (https://kanjivg.tagaini.net), © Ulrich Apel, giấy phép CC BY-SA 3.0.")
[void]$sb.AppendLine('   Tệp được tạo tự động bằng tools/build-strokes.ps1 — không sửa tay. viewBox 0 0 109 109. */')
[void]$sb.AppendLine('JP.data.strokes = Object.assign(JP.data.strokes || {}, {')
$keys = @($map.Keys)
for ($i = 0; $i -lt $keys.Count; $i++) {
  $k = $keys[$i]
  $arr = ($map[$k] | ForEach-Object { '"' + $_ + '"' }) -join ','
  $comma = $(if ($i -lt $keys.Count - 1) { ',' } else { '' })
  [void]$sb.AppendLine("""$k"":[$arr]$comma")
}
[void]$sb.AppendLine('});')
[IO.File]::WriteAllText($out, $sb.ToString(), [Text.UTF8Encoding]::new($false))
"Đã ghi $($keys.Count) ký tự vào $out"
if ($bad.Count) { "Bỏ qua (dữ liệu không hợp lệ): $($bad -join ' ')" }
