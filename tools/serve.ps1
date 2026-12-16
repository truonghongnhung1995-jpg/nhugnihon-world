# Server tĩnh tối giản để chạy app trên máy (không cần cài Python/Node).
# Cách dùng:  powershell -ExecutionPolicy Bypass -File tools\serve.ps1  [-Port 8080]
# Sau đó mở http://localhost:8080 trong Chrome/Edge.
param([int]$Port = 8080)

$root = Split-Path -Parent $PSScriptRoot
# Thêm dấu \ ở cuối để thư mục "anh em" có tên bắt đầu giống (vd. nihongo-app-cu) không lọt qua kiểm tra.
$rootDir = $root.TrimEnd('\') + '\'
$types = @{
  '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.css'='text/css; charset=utf-8'
  '.json'='application/json; charset=utf-8'; '.webmanifest'='application/manifest+json'; '.svg'='image/svg+xml'
  '.png'='image/png'; '.mp3'='audio/mpeg'; '.ico'='image/x-icon'; '.md'='text/markdown; charset=utf-8'; '.txt'='text/plain; charset=utf-8'
}
$listener = [System.Net.HttpListener]::new()
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()
Write-Host "Nhugnihon đang chạy tại http://localhost:$Port  (Ctrl+C để dừng)"
try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $res = $ctx.Response
    try {
      $rel = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath.TrimStart('/'))
      if ([string]::IsNullOrEmpty($rel)) { $rel = 'index.html' }
      $full = [IO.Path]::GetFullPath((Join-Path $root $rel))
      if (-not $full.StartsWith($rootDir, [StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path -LiteralPath $full -PathType Leaf)) {
        $res.StatusCode = 404; $bytes = [Text.Encoding]::UTF8.GetBytes('Not found')
      } else {
        $ext = [IO.Path]::GetExtension($full).ToLower()
        $res.ContentType = $(if ($types.ContainsKey($ext)) { $types[$ext] } else { 'application/octet-stream' })
        $res.Headers.Add('Cache-Control', 'no-cache')
        $bytes = [IO.File]::ReadAllBytes($full)
      }
      $res.ContentLength64 = $bytes.Length
      $res.OutputStream.Write($bytes, 0, $bytes.Length)
    } catch { $res.StatusCode = 500 } finally { $res.Close() }
  }
} finally { $listener.Stop() }
