# Deng-Yx Workstation · 本地记录服务（PowerShell 版，不需要安装任何东西）
# 作用：① 把工作台当普通网站提供出来（http://127.0.0.1:5178）
#       ② 把做题记录写进本文件夹根目录的「做题记录.txt」
# 由「启动工作台.bat」自动拉起，一般不用手动运行。

$ErrorActionPreference = "Stop"
$root = $PSScriptRoot
if (-not $root) { $root = Split-Path -Parent $MyInvocation.MyCommand.Definition }
$port = 5178
$txtPath = Join-Path $root "做题记录.txt"
$jsonPath = Join-Path $root "做题记录_备份.json"

$mime = @{
  ".html" = "text/html; charset=utf-8"; ".htm" = "text/html; charset=utf-8";
  ".js"   = "text/javascript; charset=utf-8"; ".css" = "text/css; charset=utf-8";
  ".json" = "application/json; charset=utf-8"; ".txt" = "text/plain; charset=utf-8";
  ".png"  = "image/png"; ".jpg" = "image/jpeg"; ".jpeg" = "image/jpeg";
  ".gif"  = "image/gif"; ".svg" = "image/svg+xml"; ".ico" = "image/x-icon";
  ".woff" = "font/woff"; ".woff2" = "font/woff2"; ".ttf" = "font/ttf";
  ".mp3"  = "audio/mpeg"; ".mp4" = "video/mp4"
}

function Get-Stamp([datetime]$d) {
  return $d.ToString("yyyy-MM-dd HH:mm:ss")
}
function Norm-Who([string]$w) {
  if ($null -eq $w) { return "我" }
  $s = $w.Trim().Trim('"', "'", [char]0x201C, [char]0x201D, [char]0x2018, [char]0x2019)
  $s = $s.Trim()
  if ($s -eq "") { return "我" }
  if ($s.Contains("本次更新") -or $s.Contains("更新：")) { return "我" }
  return $s
}
function Get-RecKey($r) {
  $ts = [long]([math]::Round(([double]$r.ts) / 1000))
  return (Norm-Who $r.who) + "|" + $r.sub + "|" + $r.type + "|" + $r.count + "|" + $ts
}
function Sanitize($list) {
  $seen = @{}
  $out = New-Object System.Collections.ArrayList
  foreach ($r in @($list)) {
    if ($null -eq $r) { continue }
    $cnt = 0
    [void][int]::TryParse([string]$r.count, [ref]$cnt)
    $ts = 0.0
    [void][double]::TryParse([string]$r.ts, [ref]$ts)
    $rec = [pscustomobject]@{
      who   = (Norm-Who ([string]$r.who))
      sub   = ([string]$r.sub)
      type  = ([string]$r.type)
      count = [math]::Max(0, $cnt)
      ts    = $ts
    }
    if ($rec.ts -le 0 -or $rec.type -eq "") { continue }
    $k = Get-RecKey $rec
    if ($seen.ContainsKey($k)) { continue }
    $seen[$k] = 1
    [void]$out.Add($rec)
  }
  return $out
}
function Read-Merged {
  if (-not (Test-Path -LiteralPath $jsonPath)) { return (New-Object System.Collections.ArrayList) }
  try {
    $raw = [System.IO.File]::ReadAllText($jsonPath, [System.Text.Encoding]::UTF8)
    $o = $raw | ConvertFrom-Json
    if ($null -eq $o) { return (New-Object System.Collections.ArrayList) }
    if ($o.PSObject.Properties.Name -contains "records") { return (Sanitize $o.records) }
    return (Sanitize $o)
  } catch {
    return (New-Object System.Collections.ArrayList)
  }
}
function Merge-All($a, $b) {
  $all = New-Object System.Collections.ArrayList
  foreach ($r in @($a)) { if ($null -ne $r) { [void]$all.Add($r) } }
  foreach ($r in @($b)) { if ($null -ne $r) { [void]$all.Add($r) } }
  $clean = @(Sanitize $all)
  $clean = @($clean | Where-Object { $null -ne $_ })
  $sorted = @($clean | Sort-Object -Property ts)
  $sorted = @($sorted | Where-Object { $null -ne $_ })
  return ,$sorted
}
function Get-Subject([string]$sub) {
  if ($sub -like "*数学*") { return "数学" }
  if ($sub -like "*语文*") { return "语文" }
  if ($sub -like "*英语*") { return "英语" }
  if ($sub -like "*物理*") { return "物理" }
  return "其他"
}
function Build-Txt($records) {
  $sb = New-Object System.Text.StringBuilder
  $now = Get-Date
  [void]$sb.AppendLine("Deng-Yx Workstation · 做题记录")
  [void]$sb.AppendLine("这是工作台自动写出的记录文件，删掉不会影响网页运行，但删了就没有这份存档了。")
  [void]$sb.AppendLine("最后更新：" + (Get-Stamp $now))
  $totalQ = 0
  $bySub = @{}
  foreach ($r in $records) {
    $totalQ += [int]$r.count
    $k = Get-Subject ([string]$r.sub)
    if (-not $bySub.ContainsKey($k)) { $bySub[$k] = 0 }
    $bySub[$k] += [int]$r.count
  }
  [void]$sb.AppendLine("合计：" + @($records).Count + " 条记录 / " + $totalQ + " 道题")
  [void]$sb.AppendLine("=========================================================")
  if (@($records).Count -eq 0) {
    [void]$sb.AppendLine("（还没有记录：在任意科目做完一次练习后，这里会自动出现）")
  }
  $i = 0
  foreach ($r in $records) {
    $i++
    $t = [DateTimeOffset]::FromUnixTimeMilliseconds([long]$r.ts).LocalDateTime
    $line = "{0,3}. {1}  {2}  {3} · {4}  {5} 道" -f $i, (Get-Stamp $t), $r.who, $r.sub, $r.type, $r.count
    [void]$sb.AppendLine($line)
  }
  [void]$sb.AppendLine("=========================================================")
  $stat = @()
  foreach ($k in @("数学", "语文", "英语", "物理", "其他")) {
    if ($bySub.ContainsKey($k)) { $stat += ($k + " " + $bySub[$k] + " 道") }
  }
  if ($stat.Count -gt 0) { [void]$sb.AppendLine("按学科：" + ($stat -join " / ")) } else { [void]$sb.AppendLine("按学科：暂无") }
  [void]$sb.AppendLine("")
  return $sb.ToString()
}
function Save-Records($records) {
  $list = @()
  foreach ($r in @($records)) { if ($null -ne $r) { $list += $r } }
  $txt = Build-Txt $list
  $enc = New-Object System.Text.UTF8Encoding($false)
  [System.IO.File]::WriteAllText($txtPath, $txt, $enc)
  $obj = [pscustomobject]@{ app = "zkcz"; ver = 1; savedAt = (Get-Stamp (Get-Date)); records = @($list) }
  [System.IO.File]::WriteAllText($jsonPath, ($obj | ConvertTo-Json -Depth 6), $enc)
}

function Send-Http($stream, [int]$code, [string]$reason, [string]$ctype, [byte[]]$bytes) {
  $head = "HTTP/1.1 $code $reason`r`n" +
          "Content-Type: $ctype`r`n" +
          "Content-Length: $($bytes.Length)`r`n" +
          "Cache-Control: no-store`r`n" +
          "Connection: close`r`n" +
          "Access-Control-Allow-Origin: *`r`n" +
          "Access-Control-Allow-Methods: GET, POST, OPTIONS`r`n" +
          "Access-Control-Allow-Headers: Content-Type`r`n`r`n"
  $hb = [System.Text.Encoding]::ASCII.GetBytes($head)
  $stream.Write($hb, 0, $hb.Length)
  if ($bytes.Length -gt 0) { $stream.Write($bytes, 0, $bytes.Length) }
  $stream.Flush()
}
function Send-Text($stream, [int]$code, [string]$reason, [string]$text) {
  Send-Http $stream $code $reason "text/plain; charset=utf-8" ([System.Text.Encoding]::UTF8.GetBytes($text))
}
function Send-Json($stream, [int]$code, $obj) {
  Send-Http $stream $code "OK" "application/json; charset=utf-8" ([System.Text.Encoding]::UTF8.GetBytes(($obj | ConvertTo-Json -Depth 6 -Compress)))
}

function Handle-Client($client) {
  $client.ReceiveTimeout = 8000
  $stream = $client.GetStream()
  $stream.ReadTimeout = 6000
  $hdr = New-Object System.IO.MemoryStream
  $one = New-Object byte[] 1
  $m = 0
  while ($m -lt 4) {
    $n = $stream.Read($one, 0, 1)
    if ($n -le 0) { return }
    $b = $one[0]
    $hdr.WriteByte($b)
    if ($m -eq 0 -and $b -eq 13) { $m = 1 }
    elseif ($m -eq 1 -and $b -eq 10) { $m = 2 }
    elseif ($m -eq 2 -and $b -eq 13) { $m = 3 }
    elseif ($m -eq 3 -and $b -eq 10) { $m = 4 }
    else { $m = 0 }
    if ($hdr.Length -gt 32768) { return }
  }
  $head = [System.Text.Encoding]::ASCII.GetString($hdr.ToArray())
  $lines = $head -split "`r`n"
  if ($lines.Count -lt 1) { return }
  $parts = $lines[0] -split " "
  if ($parts.Count -lt 2) { return }
  $method = $parts[0].ToUpper()
  $target = $parts[1]
  $headers = @{}
  for ($i = 1; $i -lt $lines.Count; $i++) {
    $ln = $lines[$i]
    if ($ln -match "^([^:]+):\s*(.*)$") { $headers[$matches[1].Trim().ToLower()] = $matches[2].Trim() }
  }
  $len = 0
  if ($headers.ContainsKey("content-length")) { [void][int]::TryParse($headers["content-length"], [ref]$len) }
  $bodyText = ""
  if ($len -gt 0 -and $len -lt 16777216) {
    $buf = New-Object byte[] $len
    $read = 0
    while ($read -lt $len) {
      $n = $stream.Read($buf, $read, $len - $read)
      if ($n -le 0) { break }
      $read += $n
    }
    $bodyText = [System.Text.Encoding]::UTF8.GetString($buf, 0, $read)
  }

  if ($method -eq "OPTIONS") { Send-Text $stream 204 "No Content" ""; return }

  $pathPart = $target
  $q = $pathPart.IndexOf("?")
  if ($q -ge 0) { $pathPart = $pathPart.Substring(0, $q) }

  if ($pathPart -eq "/api/ping") { Send-Json $stream 200 ([pscustomobject]@{ ok = $true; name = "zkcz-local-server"; port = $port }); return }

  if ($pathPart -eq "/api/records") {
    if ($method -eq "POST") {
      $incoming = @()
      try {
        $parsed = $bodyText | ConvertFrom-Json
        if ($parsed -is [array]) { $incoming = $parsed }
        elseif ($null -ne $parsed -and ($parsed.PSObject.Properties.Name -contains "records")) { $incoming = $parsed.records }
      } catch { $incoming = @() }
      $merged = Merge-All (Read-Merged) $incoming
      try {
        Save-Records $merged
        Write-Host ("[{0}] 收到 {1} 条，合并后 {2} 条 → 做题记录.txt" -f (Get-Stamp (Get-Date)), @($incoming).Count, @($merged).Count)
        Send-Json $stream 200 ([pscustomobject]@{ ok = $true; count = @($merged).Count })
      } catch {
        Send-Json $stream 500 ([pscustomobject]@{ ok = $false; error = $_.Exception.Message })
      }
      return
    }
    if ($method -eq "GET") {
      $merged = Read-Merged
      Send-Json $stream 200 ([pscustomobject]@{ ok = $true; savedAt = (Get-Stamp (Get-Date)); records = @($merged) })
      return
    }
    Send-Json $stream 405 ([pscustomobject]@{ ok = $false })
    return
  }

  if ($method -ne "GET" -and $method -ne "HEAD") { Send-Text $stream 405 "Method Not Allowed" "405"; return }

  $rel = [System.Uri]::UnescapeDataString($pathPart)
  if ($rel -eq "/" -or $rel -eq "") { $rel = "/index.html" }
  $rel = $rel.TrimStart("/")
  $full = [System.IO.Path]::GetFullPath((Join-Path $root $rel))
  if (-not $full.StartsWith([System.IO.Path]::GetFullPath($root))) { Send-Text $stream 403 "Forbidden" "403"; return }
  if (-not (Test-Path -LiteralPath $full -PathType Leaf)) { Send-Text $stream 404 "Not Found" ("404 Not Found: " + $rel); return }
  $ext = [System.IO.Path]::GetExtension($full).ToLower()
  $ctype = "application/octet-stream"
  if ($mime.ContainsKey($ext)) { $ctype = $mime[$ext] }
  try {
    $bytes = [System.IO.File]::ReadAllBytes($full)
    Send-Http $stream 200 "OK" $ctype $bytes
  } catch {
    Send-Text $stream 500 "Internal Server Error" "500"
  }
}

$listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $port)
try {
  $listener.Start()
} catch {
  Write-Host ("端口 " + $port + " 被占用：工作台可能已经开着了，直接打开 http://127.0.0.1:" + $port + "/ 即可。")
  Start-Sleep -Seconds 5
  exit
}

Write-Host ""
Write-Host "  Deng-Yx Workstation 本地服务已启动"
Write-Host ("  地址：http://127.0.0.1:" + $port + "/")
Write-Host ("  做题记录会写到：" + $txtPath)
Write-Host "  这个窗口最小化即可；关掉它就停止服务，记录文件不会丢。"
Write-Host ""

while ($true) {
  $client = $null
  try {
    $client = $listener.AcceptTcpClient()
    Handle-Client $client
  } catch {
    # 单个请求出问题不影响后面的请求
  } finally {
    if ($null -ne $client) { try { $client.Close() } catch {} }
  }
}
