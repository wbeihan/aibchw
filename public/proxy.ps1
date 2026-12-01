# Local CORS proxy: forwards /feed/<section>.xml to the full-text RSS mirror.
# Runs on Windows PowerShell 5.1 with no extra dependency.

$ErrorActionPreference = 'Stop'

$port = 8787
$ttlSeconds = 300
$baseUrl = 'https://feed.quanwenrss.com/feed/'
$feedNames = @{
    'bbc-news'      = 'bbc-news.xml'
    'bbc-business'  = 'bbc-business.xml'
    'bbc-technology'= 'bbc-technology.xml'
    'bbc-world'     = 'bbc-world.xml'
}
$script:cache = @{}

function Get-FeedBytes([string]$name) {
    if ($script:cache.ContainsKey($name)) {
        $entry = $script:cache[$name]
        if (((Get-Date) - $entry.Time).TotalSeconds -lt $ttlSeconds) {
            return @{ Bytes = $entry.Bytes; Hit = $true }
        }
    }

    $url = $baseUrl + $feedNames[$name]
    $request = [System.Net.WebRequest]::Create($url)
    $request.Method = 'GET'
    $request.Timeout = 30000
    $request.UserAgent = 'CanaryNewsBoard/1.0'
    $response = $request.GetResponse()
    try {
        $memory = New-Object System.IO.MemoryStream
        $response.GetResponseStream().CopyTo($memory)
        $bytes = $memory.ToArray()
    } finally {
        $response.Close()
    }

    $script:cache[$name] = @{ Bytes = $bytes; Time = Get-Date }
    return @{ Bytes = $bytes; Hit = $false }
}

function Send-Response($stream, [int]$status, [string]$reason, [byte[]]$bytes, [string]$contentType, [bool]$cacheHit) {
    $head = "HTTP/1.1 $status $reason`r`n"
    $head += "Content-Type: $contentType`r`n"
    $head += "Content-Length: $($bytes.Length)`r`n"
    $head += "Access-Control-Allow-Origin: *`r`n"
    $head += "Access-Control-Allow-Methods: GET, OPTIONS`r`n"
    $head += "Access-Control-Allow-Headers: *`r`n"
    $head += "Cache-Control: no-store`r`n"
    $head += "X-Cache: $(if ($cacheHit) { 'HIT' } else { 'MISS' })`r`n"
    $head += "Connection: close`r`n`r`n"

    $headBytes = [System.Text.Encoding]::ASCII.GetBytes($head)
    $stream.Write($headBytes, 0, $headBytes.Length)
    if ($bytes.Length -gt 0) {
        $stream.Write($bytes, 0, $bytes.Length)
    }
    $stream.Flush()
}

$listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $port)
$listener.Start()
Write-Host "Local proxy running at http://127.0.0.1:$port/" -ForegroundColor Green
Write-Host "Keep this window open. Press Ctrl+C to stop." -ForegroundColor DarkGray

try {
    while ($true) {
        $client = $listener.AcceptTcpClient()
        try {
            $stream = $client.GetStream()
            $reader = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::ASCII, $false, 1024, $true)
            $requestLine = $reader.ReadLine()
            if (-not $requestLine) { continue }
            while ($reader.ReadLine() -ne '') { }

            $parts = $requestLine -split '\s+'
            $method = $parts[0]
            $path = $parts[1]

            if ($method -eq 'OPTIONS') {
                Send-Response $stream 204 'No Content' ([System.Text.Encoding]::ASCII.GetBytes('')) 'text/plain' $false
                continue
            }

            if ($method -ne 'GET') {
                $body = [System.Text.Encoding]::ASCII.GetBytes('Method Not Allowed')
                Send-Response $stream 405 'Method Not Allowed' $body 'text/plain' $false
                continue
            }

            $match = [regex]::Match($path, '^/feed/(bbc-[a-z]+)\.xml')
            if (-not $match.Success -or -not $feedNames.ContainsKey($match.Groups[1].Value)) {
                $body = [System.Text.Encoding]::ASCII.GetBytes('Not Found')
                Send-Response $stream 404 'Not Found' $body 'text/plain' $false
                continue
            }

            $name = $match.Groups[1].Value
            try {
                $result = Get-FeedBytes $name
                Send-Response $stream 200 'OK' $result.Bytes 'application/rss+xml; charset=utf-8' $result.Hit
                $state = if ($result.Hit) { 'cache hit' } else { 'fetched' }
                Write-Host "$path  $state"
            } catch {
                $body = [System.Text.Encoding]::ASCII.GetBytes("Upstream request failed: $($_.Exception.Message)")
                Send-Response $stream 502 'Bad Gateway' $body 'text/plain' $false
            }
        } finally {
            $client.Close()
        }
    }
} finally {
    $listener.Stop()
}
