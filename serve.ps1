$root = $PSScriptRoot
$port = 3000

$mime = @{
    html  = 'text/html; charset=utf-8'
    css   = 'text/css; charset=utf-8'
    js    = 'application/javascript; charset=utf-8'
    jpg   = 'image/jpeg'
    jpeg  = 'image/jpeg'
    png   = 'image/png'
    gif   = 'image/gif'
    webp  = 'image/webp'
    svg   = 'image/svg+xml'
    ico   = 'image/x-icon'
    woff2 = 'font/woff2'
    woff  = 'font/woff'
    ttf   = 'font/ttf'
}

$listener = [System.Net.HttpListener]::new()
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Start()
Write-Host "Serving $root on http://localhost:$port"

while ($listener.IsListening) {
    try {
        $ctx  = $listener.GetContext()
        $req  = $ctx.Request
        $res  = $ctx.Response

        $localPath = [Uri]::UnescapeDataString($req.Url.LocalPath)
        if ($localPath -eq '/') { $localPath = '/index.html' }
        $localPath = $localPath -replace '\.\.', ''

        $filePath = Join-Path $root $localPath.TrimStart('/')

        if (Test-Path $filePath -PathType Leaf) {
            $ext   = [IO.Path]::GetExtension($filePath).TrimStart('.').ToLower()
            $ct    = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { 'application/octet-stream' }
            $bytes = [IO.File]::ReadAllBytes($filePath)

            $res.StatusCode      = 200
            $res.ContentType     = $ct
            $res.ContentLength64 = $bytes.LongLength
            $res.OutputStream.Write($bytes, 0, $bytes.Length)
        } else {
            $body  = [Text.Encoding]::UTF8.GetBytes("404 Not Found: $localPath")
            $res.StatusCode      = 404
            $res.ContentType     = 'text/plain; charset=utf-8'
            $res.ContentLength64 = $body.LongLength
            $res.OutputStream.Write($body, 0, $body.Length)
        }
        $res.OutputStream.Close()
    } catch { }
}
