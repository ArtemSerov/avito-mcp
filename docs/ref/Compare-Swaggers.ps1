$ErrorActionPreference = 'Stop'
$fork = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$refPath = Join-Path $PSScriptRoot 'avito-api-openapi.json'
$out = Join-Path $PSScriptRoot 'compare-report.md'
Write-Host ('FORK=' + $fork)

$liveSlugs = @(
  'accounts-hierarchy','ads','auction','auth','autoload','autostrategy','autoteka','avito-promo',
  'calltracking','carservice','cpa','cpxpromo','delivery-sandbox','digital-goods','item','job',
  'messenger','order-management','promotion','ratings','realty-reports','rkf','sbc-gateway',
  'stock-management','str','tariff-composition','trxpromo','user'
)

$map = @{
  'account-hierarchy.json' = @('accounts-hierarchy')
  'authorization.json' = @('auth')
  'autoload.json' = @('autoload')
  'calltracking.json' = @('calltracking')
  'cpa-auction.json' = @('auction')
  'cpa-target-action.json' = @('cpxpromo')
  'cpa.json' = @('cpa')
  'delivery.json' = @('delivery-sandbox')
  'items.json' = @('item')
  'messenger-discounts.json' = @('sbc-gateway')
  'messenger.json' = @('messenger')
  'orders.json' = @('order-management')
  'promotion.json' = @('promotion')
  'reviews.json' = @('ratings')
  'stock-management.json' = @('stock-management')
  'tariffs.json' = @('tariff-composition')
  'trxpromo.json' = @('trxpromo')
  'user.json' = @('user')
}

function Get-Ops($pathsObj) {
  $set = New-Object 'System.Collections.Generic.HashSet[string]'
  if (-not $pathsObj) { return $set }
  foreach ($p in $pathsObj.PSObject.Properties) {
    foreach ($m in $p.Value.PSObject.Properties) {
      if ($m.Name -match '^(get|post|put|patch|delete)$') {
        [void]$set.Add(('{0} {1}' -f $m.Name.ToUpper(), $p.Name))
      }
    }
  }
  return $set
}

Write-Host 'Parsing reference OpenAPI...'
$ref = Get-Content $refPath -Raw -Encoding UTF8 | ConvertFrom-Json
$refOps = Get-Ops $ref.paths
Write-Host ('REF_OPS=' + $refOps.Count)

$forkOpsAll = New-Object 'System.Collections.Generic.HashSet[string]'
$forkByFile = @{}
Get-ChildItem (Join-Path $fork 'swaggers\*.json') | ForEach-Object {
  $j = Get-Content $_.FullName -Raw -Encoding UTF8 | ConvertFrom-Json
  $ops = Get-Ops $j.paths
  $forkByFile[$_.Name] = $ops
  foreach ($o in $ops) { [void]$forkOpsAll.Add($o) }
}
Write-Host ('FORK_OPS=' + $forkOpsAll.Count)

$missingInFork = New-Object System.Collections.Generic.List[string]
$extraInFork = New-Object System.Collections.Generic.List[string]
foreach ($o in ($refOps | Sort-Object)) {
  if (-not $forkOpsAll.Contains($o)) { $missingInFork.Add($o) }
}
foreach ($o in ($forkOpsAll | Sort-Object)) {
  if (-not $refOps.Contains($o)) { $extraInFork.Add($o) }
}

$coveredSlugs = @()
foreach ($v in $map.Values) { $coveredSlugs += $v }
$coveredSlugs = $coveredSlugs | Select-Object -Unique
$notBundled = $liveSlugs | Where-Object { $coveredSlugs -notcontains $_ }

$forkPaths = New-Object 'System.Collections.Generic.HashSet[string]'
foreach ($o in $forkOpsAll) {
  $parts = $o -split ' ', 2
  [void]$forkPaths.Add($parts[1])
}

$newMethodsOnKnownPaths = New-Object System.Collections.Generic.List[string]
$newPaths = New-Object System.Collections.Generic.List[string]
foreach ($o in $missingInFork) {
  $parts = $o -split ' ', 2
  if ($forkPaths.Contains($parts[1])) { $newMethodsOnKnownPaths.Add($o) }
  else { $newPaths.Add($o) }
}

$fileStale = @{}
foreach ($file in $forkByFile.Keys) {
  $stale = @()
  foreach ($o in $forkByFile[$file]) {
    if (-not $refOps.Contains($o)) { $stale += $o }
  }
  $fileStale[$file] = $stale
}

$missingByRoot = @{}
foreach ($o in $missingInFork) {
  $path = ($o -split ' ', 2)[1]
  $root = ($path.Trim('/') -split '/')[0]
  if (-not $missingByRoot.ContainsKey($root)) {
    $missingByRoot[$root] = New-Object System.Collections.Generic.List[string]
  }
  $missingByRoot[$root].Add($o)
}

$lines = New-Object System.Collections.Generic.List[string]
$lines.Add('# Comparison: avito-mcp vs Avito catalog')
$lines.Add('')
$lines.Add('Schema source: MissiaL/avito-api snapshot 03.10.2026.')
$lines.Add('Live section list: /web/1/openapi/list captured 28.11.2026 (28 slugs) before IP block.')
$lines.Add('')
$lines.Add('## Summary')
$lines.Add(('- Fork ops: **{0}**' -f $forkOpsAll.Count))
$lines.Add(('- Catalog snapshot ops: **{0}**' -f $refOps.Count))
$lines.Add(('- In catalog, missing in fork: **{0}**' -f $missingInFork.Count))
$lines.Add(('- In fork, missing in snapshot: **{0}**' -f $extraInFork.Count))
$lines.Add(('- New methods on already-known paths: **{0}**' -f $newMethodsOnKnownPaths.Count))
$lines.Add(('- Brand-new path+method: **{0}**' -f $newPaths.Count))
$lines.Add('')
$lines.Add('## Live catalog sections vs fork')
$lines.Add('')
$lines.Add('|Slug|In fork|File|')
$lines.Add('|---|---|---|')
foreach ($s in $liveSlugs) {
  $file = $null
  foreach ($k in $map.Keys) {
    if ($map[$k] -contains $s) { $file = $k; break }
  }
  if ($file) { $lines.Add(('|{0}|yes|{1}|' -f $s, $file)) }
  else { $lines.Add(('|{0}|NO|-|' -f $s)) }
}
$lines.Add('')
$lines.Add('### Not bundled in fork')
foreach ($s in $notBundled) { $lines.Add(('- {0}' -f $s)) }

$lines.Add('')
$lines.Add('## New methods on paths fork already has')
if ($newMethodsOnKnownPaths.Count -eq 0) { $lines.Add('(none)') }
else { foreach ($o in $newMethodsOnKnownPaths) { $lines.Add(('- {0}' -f $o)) } }

$lines.Add('')
$lines.Add('## Present in fork but absent from snapshot 03.10')
if ($extraInFork.Count -eq 0) { $lines.Add('(none)') }
else {
  foreach ($file in ($fileStale.Keys | Sort-Object)) {
    if ($fileStale[$file].Count -eq 0) { continue }
    $lines.Add('')
    $lines.Add(('### {0} ({1})' -f $file, $fileStale[$file].Count))
    foreach ($o in $fileStale[$file]) { $lines.Add(('- {0}' -f $o)) }
  }
}

$lines.Add('')
$lines.Add('## Missing catalog ops by path root')
foreach ($root in ($missingByRoot.Keys | Sort-Object { $missingByRoot[$_].Count } -Descending)) {
  $lines.Add(('- {0}: {1}' -f $root, $missingByRoot[$root].Count))
}

$lines.Add('')
$lines.Add('## All missing catalog ops')
foreach ($o in $missingInFork) { $lines.Add(('- {0}' -f $o)) }

[System.IO.File]::WriteAllLines($out, $lines, [System.Text.UTF8Encoding]::new($false))
Write-Host ('REPORT=' + $out)
Write-Host ('missing={0} extra={1} newOnKnown={2} newPaths={3}' -f $missingInFork.Count, $extraInFork.Count, $newMethodsOnKnownPaths.Count, $newPaths.Count)
Write-Host ('NOT_BUNDLED=' + ($notBundled -join ','))
Write-Host '---- NEW ON KNOWN ----'
$newMethodsOnKnownPaths
Write-Host '---- EXTRA IN FORK ----'
$extraInFork
Write-Host '---- MISSING BY ROOT ----'
$missingByRoot.GetEnumerator() | Sort-Object { $_.Value.Count } -Descending | ForEach-Object {
  '{0}`t{1}' -f $_.Key, $_.Value.Count
}
