param(
    [string]$GamePath = '',
    [ValidateSet('install','uninstall','')]
    [string]$Mode = '',
    [string]$SaveKey = 'F6',
    [string]$LoadKey = 'F7',
    [string]$MenuKey = 'F1',
    [string]$ItemKey = 'F10',
    [string]$VictoryKey = 'F11',
    [string]$MapKey = 'M',
    [string]$MapOpacity = '0.65'
)
$ErrorActionPreference = 'Stop'
$PluginName = 'QuickSaveLoad'
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$PluginSrc = Join-Path $ScriptDir 'QuickSaveLoad.js'
$DefaultParams = [ordered]@{
    SaveKey = $SaveKey
    LoadKey = $LoadKey
    MenuKey = $MenuKey
    ItemKey = $ItemKey
    VictoryKey = $VictoryKey
    MapKey = $MapKey
    MapOpacity = $MapOpacity
    AllowSaveInBattle = 'false'
    AllowLoadOnTitle = 'true'
    ShowToast = 'true'
}
$EntryRe = '\{"name":"QuickSaveLoad","status":(?:true|false),"description":"[^"]*","parameters":\{[^{}]*\}\}'

function Say($t, $c = 'White') { Write-Host $t -ForegroundColor $c }

function Find-JsDir([string]$root) {
    $cands = @('www\js', 'js', 'resources\app\js', 'resources\app\www\js', 'resources\app.nw\js', 'resources\app.nw\www\js', 'app\js', 'app\www\js')
    foreach ($c in $cands) {
        $d = Join-Path $root $c
        if (Test-Path -LiteralPath (Join-Path $d 'plugins.js')) { return $d }
    }
    $f = Get-ChildItem -LiteralPath $root -Recurse -Depth 4 -Filter 'plugins.js' -File -ErrorAction SilentlyContinue |
         Where-Object { $_.Directory.Name -eq 'js' } | Select-Object -First 1
    if ($f) { return $f.DirectoryName }
    return $null
}

function Read-PluginsJs([string]$file) {
    $bytes = [System.IO.File]::ReadAllBytes($file)
    $bom = ($bytes.Length -ge 3 -and $bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF)
    $enc = New-Object System.Text.UTF8Encoding($false, $true)
    $start = 0; if ($bom) { $start = 3 }
    $text = $enc.GetString($bytes, $start, $bytes.Length - $start)
    return @{ Text = $text; Bom = $bom }
}

function Write-PluginsJs([string]$file, [string]$text, [bool]$bom) {
    $enc = New-Object System.Text.UTF8Encoding($bom)
    [System.IO.File]::WriteAllText($file, $text, $enc)
}

function Get-P($obj, $name) {
    if ($null -eq $obj) { return $null }
    $pr = $obj.PSObject.Properties[$name]
    if ($pr -and $null -ne $pr.Value -and [string]$pr.Value -ne '') { return [string]$pr.Value }
    return $null
}

function Build-Entry([string]$status, [string]$desc, $existing) {
    $parts = New-Object System.Collections.Generic.List[string]
    foreach ($k in $DefaultParams.Keys) {
        $v = Get-P $existing $k
        if ($null -eq $v) { $v = $DefaultParams[$k] }
        $parts.Add(('"' + $k + '":"' + $v + '"'))
    }
    if (-not $status) { $status = 'true' }
    if ($null -eq $desc) { $desc = '' }
    return '{"name":"QuickSaveLoad","status":' + $status + ',"description":"' + $desc + '","parameters":{' + ($parts -join ',') + '}}'
}

function New-DefaultEntry { Build-Entry 'true' '' $null }

function Do-Install([string]$jsDir) {
    if (-not (Test-Path -LiteralPath $PluginSrc)) { throw "找不到 QuickSaveLoad.js（应与本脚本在同一文件夹）：$PluginSrc" }
    $engine = '未知'
    if (Test-Path -LiteralPath (Join-Path $jsDir 'rmmz_core.js')) { $engine = 'MZ' }
    elseif (Test-Path -LiteralPath (Join-Path $jsDir 'rpg_core.js')) { $engine = 'MV' }
    Say "检测到引擎：RPG Maker $engine    js 目录：$jsDir" Cyan
    if ($engine -eq '未知') { Say '警告：没找到 rmmz_core.js / rpg_core.js，可能不是 MV/MZ 游戏，仍继续写入。' Yellow }

    $pluginsDir = Join-Path $jsDir 'plugins'
    if (-not (Test-Path -LiteralPath $pluginsDir)) { New-Item -ItemType Directory -Path $pluginsDir | Out-Null }
    Copy-Item -LiteralPath $PluginSrc -Destination (Join-Path $pluginsDir 'QuickSaveLoad.js') -Force
    Say '已复制 QuickSaveLoad.js 到 js\plugins\' Green

    $pj = Join-Path $jsDir 'plugins.js'
    $r = Read-PluginsJs $pj
    $text = $r.Text
    if ($text -match $EntryRe) {
        $old = $Matches[0]
        $obj = $old | ConvertFrom-Json
        $newEntry = Build-Entry ([string]$obj.status).ToLower() ([string]$obj.description) $obj.parameters
        if ($newEntry -eq $old) {
            Say 'plugins.js 里已经登记过 QuickSaveLoad，插件文件已更新为最新版，参数无需改动。' Yellow
        } else {
            $text2 = $text.Remove($text.IndexOf($old), $old.Length).Insert($text.IndexOf($old), $newEntry)
            Write-PluginsJs $pj $text2 $r.Bom
            Say 'plugins.js 已有登记，已补上新参数（已改过的热键会保留）。' Green
        }
        return
    }
    if ($text -match '"name"\s*:\s*"QuickSaveLoad"' -or $text -match "name\s*:\s*'QuickSaveLoad'") {
        Say 'plugins.js 里已有 QuickSaveLoad，但条目格式不是本脚本写入的，只更新了插件文件，请手动补上 MenuKey / ItemKey / VictoryKey / MapKey / MapOpacity 参数。' Yellow
        return
    }
    $bak = $pj + '.bak_qsl'
    if (-not (Test-Path -LiteralPath $bak)) {
        Copy-Item -LiteralPath $pj -Destination $bak
        Say "已备份原文件：$bak" Green
    }
    $idx = $text.LastIndexOf(']')
    if ($idx -lt 0 -or $text.Substring($idx) -notmatch '^\]\s*;?\s*$') {
        throw 'plugins.js 结尾格式不认识，已放弃修改（插件文件已复制，但没有登记）。'
    }
    $head = $text.Substring(0, $idx).TrimEnd()
    $tail = $text.Substring($idx)
    $nl = "`n"; if ($text.Contains("`r`n")) { $nl = "`r`n" }
    $entry = New-DefaultEntry
    if ($head.EndsWith('[')) { $sep = $nl }
    elseif ($head.EndsWith(',')) { $sep = $nl }
    else { $sep = ',' + $nl }
    $new = $head + $sep + $entry + $nl + $tail
    Write-PluginsJs $pj $new $r.Bom
    Say "已在 plugins.js 登记插件。存档 $SaveKey，读档 $LoadKey，菜单 $MenuKey，物品 $ItemKey，胜利 $VictoryKey，地图 $MapKey（透明度 $MapOpacity）。" Green
}

function Do-Uninstall([string]$jsDir) {
    $pj = Join-Path $jsDir 'plugins.js'
    $r = Read-PluginsJs $pj
    $text = $r.Text
    if ($text -match $EntryRe) {
        $bak = $pj + '.bak_qsl_uninstall'
        if (-not (Test-Path -LiteralPath $bak)) { Copy-Item -LiteralPath $pj -Destination $bak }
        $n = [regex]::Replace($text, ',\s*' + $EntryRe, '', 1)
        if ($n -eq $text) { $n = [regex]::Replace($text, $EntryRe + '\s*,\s*', '', 1) }
        if ($n -eq $text) { $n = [regex]::Replace($text, $EntryRe, '', 1) }
        Write-PluginsJs $pj $n $r.Bom
        Say '已从 plugins.js 移除登记。' Green
    } elseif ($text -match 'QuickSaveLoad') {
        Say 'plugins.js 里的 QuickSaveLoad 条目格式不是本脚本写入的，请手动删除，或用 .bak_qsl 备份还原。' Yellow
    } else {
        Say 'plugins.js 里没有 QuickSaveLoad 条目。' Yellow
    }
    $f = Join-Path (Join-Path $jsDir 'plugins') 'QuickSaveLoad.js'
    if (Test-Path -LiteralPath $f) { Remove-Item -LiteralPath $f -Force; Say '已删除 js\plugins\QuickSaveLoad.js' Green }
}

try {
    Say '===== RPG Maker MV/MZ 快捷存档/读档/菜单/物品/一键胜利/地图插件 =====' Cyan
    if (-not $Mode) {
        Say '1 = 安装    2 = 卸载'
        $m = Read-Host '请选择 (1/2)'
        if ($m -eq '2') { $Mode = 'uninstall' } else { $Mode = 'install' }
    }
    if (-not $GamePath) { $GamePath = Read-Host '请粘贴游戏文件夹路径（或把文件夹拖到 安装.bat / 卸载.bat 上）' }
    $GamePath = $GamePath.Trim().Trim('"').TrimEnd('\')
    if (-not (Test-Path -LiteralPath $GamePath)) { throw "路径不存在：$GamePath" }
    if (-not (Get-Item -LiteralPath $GamePath).PSIsContainer) { $GamePath = Split-Path -Parent $GamePath }

    $jsDir = Find-JsDir $GamePath
    if (-not $jsDir) {
        $exe = Get-ChildItem -LiteralPath $GamePath -Filter '*.exe' -File -ErrorAction SilentlyContinue | Sort-Object Length -Descending | Select-Object -First 1
        Say '在这个文件夹里没找到 js\plugins.js。' Red
        if ($exe) { Say "可能是游戏资源被封进了 exe（如 Enigma / 单文件打包）：$($exe.Name)。这种游戏本插件不支持。" Red }
        exit 2
    }
    if ($Mode -eq 'uninstall') { Do-Uninstall $jsDir } else { Do-Install $jsDir }
    Say '完成。' Cyan
    exit 0
} catch {
    Say ('出错：' + $_.Exception.Message) Red
    exit 1
}
