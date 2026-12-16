# Nhập âm thanh người bản xứ từ Kanji alive (CC BY 4.0) cho những từ có trong app.
# Chỉ lấy tệp khi cả CHỮ VIẾT và CÁCH ĐỌC trùng khớp. Sinh audio/ka/*.mp3 và data/audio-index.js.
# Cách dùng: powershell -ExecutionPolicy Bypass -File tools\import-audio.ps1 -Zip <audio-mp3.zip> -Csv <ka_data.csv>
param([Parameter(Mandatory)][string]$Zip, [Parameter(Mandatory)][string]$Csv)
$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.IO.Compression.FileSystem
Add-Type -AssemblyName System.Web.Extensions
$root = Split-Path -Parent $PSScriptRoot
$utf8 = New-Object System.Text.UTF8Encoding($false)

function Get-Key([string]$s) { return ($s -replace '[\s。、，．,.!?！？・「」『』]', '') }
function Test-Kata([string]$s) { return $s -match '^[゠-ヿ]+$' }

# 1. Từ trong app: từ vựng và từ ví dụ của Kanji
$items = New-Object System.Collections.ArrayList
foreach ($f in "vocab-kana.js", "n5-base.js", "n5-c1.js", "n5-c2.js", "n5-c3.js", "n5-c4.js") {
  foreach ($line in [IO.File]::ReadAllLines((Join-Path $root "data\$f"), $utf8)) {
    $p = $line.Trim().Split('|')
    if ($p.Count -ge 11 -and $p[0] -match '^[A-Za-z0-9]+-[A-Za-z0-9\-]+$') {
      $rd = $p[2]; if (Test-Kata $p[1]) { $rd = $p[1] }
      [void]$items.Add(@($p[1], $rd))
    }
  }
}
$nVocab = $items.Count
foreach ($line in [IO.File]::ReadAllLines((Join-Path $root "data\n5-kanji.js"), $utf8)) {
  $p = $line.Split('|')
  if ($p.Count -eq 7 -and $p[0].Length -eq 1) { foreach ($e in $p[5].Split(';')) { $x = $e.Split('='); if ($x.Count -eq 3) { [void]$items.Add(@($x[0].Trim(), $x[1].Trim())) } } }
}

# 2. Bảng ghép của Kanji alive: ví dụ thứ i của mỗi chữ ứng với tệp <kname>_06_<chữ cái thứ i>.mp3
$z = [IO.Compression.ZipFile]::OpenRead((Resolve-Path -LiteralPath $Zip).Path)
$entry = @{}; $count = @{}
foreach ($e in $z.Entries) { if ($e.Name -match '^(.*)_06_([a-z])\.mp3$') { $entry[$e.Name] = $e; $count[$Matches[1]] = 1 + $count[$Matches[1]] } }
$js = New-Object System.Web.Script.Serialization.JavaScriptSerializer
$map = New-Object 'System.Collections.Generic.Dictionary[string,string]'
foreach ($r in (Import-Csv -LiteralPath $Csv -Encoding UTF8)) {
  $ex = $js.DeserializeObject($r.examples)
  if ($count[$r.kname] -ne $ex.Count) { Write-Warning "Bỏ qua $($r.kanji): số tệp không khớp số ví dụ"; continue }
  for ($i = 0; $i -lt $ex.Count; $i++) {
    if ($ex[$i][0] -match '^\s*(.+?)\s*（(.+?)）\s*$') {
      $k = $Matches[1] + "|" + $Matches[2]
      if (-not $map.ContainsKey($k)) { $map[$k] = "$($r.kname)_06_$([char](97 + $i)).mp3" }
    }
  }
}

# 3. Khóa phát âm: bỏ khóa mơ hồ (một cách viết nhiều cách đọc, hoặc một cách đọc nhiều cách viết, hoặc chỉ 1 âm)
$byJp = @{}; $byRd = @{}
foreach ($it in $items) {
  $j = Get-Key $it[0]; $d = Get-Key $it[1]
  if (-not $byJp[$j]) { $byJp[$j] = @{} }; $byJp[$j][$d] = 1
  if (-not $byRd[$d]) { $byRd[$d] = @{} }; $byRd[$d][$j] = 1
}
$outDir = Join-Path $root "audio\ka"
New-Item -ItemType Directory -Force $outDir | Out-Null
$index = New-Object 'System.Collections.Generic.SortedDictionary[string,string]' ([StringComparer]::Ordinal)
$names = @{}; $matched = @{}
foreach ($it in $items) {
  $k = $it[0] + "|" + $it[1]
  if (-not $map.ContainsKey($k)) { continue }
  $j = Get-Key $it[0]; $d = Get-Key $it[1]
  $keys = @()
  if ($byJp[$j].Count -eq 1) { $keys += $j }
  if ($d.Length -ge 2 -and $byRd[$d].Count -eq 1) { $keys += $d }
  if (-not $keys.Count) { continue }
  $src = $map[$k]
  if (-not $names[$src]) {
    $safe = ($src -replace '[^A-Za-z0-9_\-\.]', '')
    $n = 2; while ($names.Values -contains $safe) { $safe = ($src -replace '[^A-Za-z0-9_\-\.]', '') -replace '\.mp3$', "-$n.mp3"; $n++ }
    $names[$src] = $safe
    [IO.Compression.ZipFileExtensions]::ExtractToFile($entry[$src], (Join-Path $outDir $safe), $true)
  }
  foreach ($key in $keys) { $index[$key] = $names[$src] }
  $matched[$k] = $src
}
$z.Dispose()

# 4. Ghi chỉ mục
$lines = @(
  '/* Chỉ mục audio thu âm của người Nhật bản ngữ (ưu tiên cao nhất khi phát âm). TỰ SINH bởi tools/import-audio.ps1.',
  '   JP.data.audioSources: "mã nguồn": {name, speaker, license, licenseUrl, url, attribution}',
  '   JP.data.audio:        "văn bản tiếng Nhật đã bỏ dấu câu và khoảng trắng": {file, source}',
  '   Chỉ có từ khớp cả chữ viết lẫn cách đọc; khóa mơ hồ bị loại. Không đưa giọng máy (TTS) vào đây. */',
  'JP.data.audioSources = {ka: {name: "Kanji alive", speaker: "người Nhật bản ngữ", license: "CC BY 4.0",',
  '  licenseUrl: "https://creativecommons.org/licenses/by/4.0/", url: "https://github.com/kanjialive/kanji-data-media",',
  '  attribution: "This work by Kanji alive is licensed under a Creative Commons Attribution 4.0 International License. Tệp được đổi tên, âm thanh giữ nguyên."}};',
  'JP.data.audio = (() => {',
  '  const out = {};',
  '  `'
)
$body = ($index.GetEnumerator() | ForEach-Object { "$($_.Key)=$($_.Value)" }) -join "`n"
$text = ($lines -join "`n") + "`n" + $body + "`n" + '`.trim().split("\n").forEach(l => { const [k, f] = l.trim().split("="); out[k] = {file: "audio/ka/" + f, source: "ka"}; });' + "`n  return out;`n})();`n"
[IO.File]::WriteAllText((Join-Path $root "data\audio-index.js"), $text, $utf8)
$size = (Get-ChildItem -LiteralPath $outDir -Filter *.mp3 | Measure-Object Length -Sum).Sum
"Mục trong app: $($items.Count) (từ vựng $nVocab, ví dụ Kanji $($items.Count - $nVocab))"
"Cặp chữ|đọc khớp: $($matched.Count); tệp chép: $($names.Count) ($([math]::Round($size / 1MB, 2)) MB); khóa phát âm: $($index.Count)"
