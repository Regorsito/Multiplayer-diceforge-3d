param(
  [int]$Port = 8765,
  [switch]$OpenBrowser
)

$Root = $PSScriptRoot
$Prefix = "http://localhost:$Port/"

$MimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".mjs"  = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".svg"  = "image/svg+xml"
  ".png"  = "image/png"
  ".jpg"  = "image/jpeg"
  ".ico"  = "image/x-icon"
}

$Listener = New-Object System.Net.HttpListener
$Listener.Prefixes.Add($Prefix)
$Listener.Start()

Write-Host "DiceForge 3D running at $Prefix"
Write-Host "Press Ctrl+C to stop."

if ($OpenBrowser) {
  Start-Process $Prefix
}

try {
  while ($Listener.IsListening) {
    $Context = $Listener.GetContext()
    $Request = $Context.Request
    $Response = $Context.Response

    try {
      $RelPath = [System.Uri]::UnescapeDataString($Request.Url.AbsolutePath.TrimStart('/'))
      if ([string]::IsNullOrWhiteSpace($RelPath)) {
        $RelPath = "index.html"
      }

      # Prevent path traversal outside app root
      $FullPath = [System.IO.Path]::GetFullPath((Join-Path $Root $RelPath))
      $RootFull = [System.IO.Path]::GetFullPath($Root)
      if (-not $FullPath.StartsWith($RootFull, [System.StringComparison]::OrdinalIgnoreCase)) {
        $Response.StatusCode = 403
        $Response.Close()
        continue
      }

      if (Test-Path -LiteralPath $FullPath -PathType Leaf) {
        $Ext = [System.IO.Path]::GetExtension($FullPath).ToLowerInvariant()
        $ContentType = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { "application/octet-stream" }
        $Bytes = [System.IO.File]::ReadAllBytes($FullPath)
        $Response.StatusCode = 200
        $Response.ContentType = $ContentType
        $Response.Headers.Add("Cache-Control", "no-cache")
        $Response.ContentLength64 = $Bytes.Length
        $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
      } else {
        $Response.StatusCode = 404
        $Msg = [System.Text.Encoding]::UTF8.GetBytes("Not Found")
        $Response.ContentLength64 = $Msg.Length
        $Response.OutputStream.Write($Msg, 0, $Msg.Length)
      }
    } catch {
      try { $Response.StatusCode = 500 } catch {}
    } finally {
      try { $Response.Close() } catch {}
    }
  }
} finally {
  $Listener.Stop()
  $Listener.Close()
}
