# dsa_audit.ps1 — DSA audit for Altops (React/JS)
# Usage: .\dsa_audit.ps1 [-Severity HIGH|MEDIUM|LOW|INFO] [-Fix]
# Rules are loaded from dsa_rules.ps1 in the same directory.
# Output: table of violations, then a summary line.

param(
    [ValidateSet("HIGH","MEDIUM","LOW","INFO","ALL")]
    [string]$Severity = "ALL",
    [switch]$Fix
)

$ErrorActionPreference = "Stop"
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
. "$here\dsa_rules.ps1"           # loads $DSA_RULES

$srcRoot = Join-Path $here "src"

if (-not (Test-Path $srcRoot)) {
    Write-Error "src\ not found under $here. Run from the altops-workshop app root."
    exit 1
}

# Severity order for filtering
$sevOrder = @{ HIGH = 0; MEDIUM = 1; LOW = 2; INFO = 3; ALL = 99 }
$minSev   = $sevOrder[$Severity]

$findings = [System.Collections.Generic.List[PSObject]]::new()

foreach ($rule in $DSA_RULES) {
    if ($sevOrder[$rule.Severity] -gt $minSev -and $Severity -ne "ALL") { continue }

    $globs = $rule.FileGlob
    foreach ($glob in $globs) {
        $files = Get-ChildItem -Path $srcRoot -Recurse -Filter $glob -File
        foreach ($file in $files) {
            $lines    = Get-Content $file.FullName
            $relative = $file.FullName.Substring($srcRoot.Length + 1)

            if ($rule.Multiline) {
                # Join into one string for multi-line patterns (R03, R04)
                $text = $lines -join "`n"
                $matches = [regex]::Matches($text, $rule.Pattern, [System.Text.RegularExpressions.RegexOptions]::Singleline)
                foreach ($m in $matches) {
                    # Approximate line number: count newlines before match position
                    $lineNo = ($text.Substring(0, $m.Index) -split "`n").Count
                    $findings.Add([PSCustomObject]@{
                        Id       = $rule.Id
                        Severity = $rule.Severity
                        File     = $relative
                        Line     = $lineNo
                        Match    = ($m.Value -replace "`n", " ").Substring(0, [Math]::Min(80, $m.Value.Length)) + "…"
                        Note     = $rule.Note
                        Desc     = $rule.Description
                    })
                }
            } else {
                for ($i = 0; $i -lt $lines.Count; $i++) {
                    if ($lines[$i] -match $rule.Pattern) {
                        $findings.Add([PSCustomObject]@{
                            Id       = $rule.Id
                            Severity = $rule.Severity
                            File     = $relative
                            Line     = $i + 1
                            Match    = $lines[$i].Trim().Substring(0, [Math]::Min(80, $lines[$i].Trim().Length))
                            Note     = $rule.Note
                            Desc     = $rule.Description
                        })
                    }
                }
            }
        }
    }
}

# Remove duplicates from multi-glob rules (same file/line/id)
$findings = $findings |
    Sort-Object Severity, File, Line |
    Group-Object { "$($_.Id)|$($_.File)|$($_.Line)" } |
    ForEach-Object { $_.Group[0] }

if ($findings.Count -eq 0) {
    Write-Host "No DSA violations found." -ForegroundColor Green
    exit 0
}

# Color map
$colors = @{ HIGH = "Red"; MEDIUM = "Yellow"; LOW = "Cyan"; INFO = "Gray" }

Write-Host ""
Write-Host ("=" * 72) -ForegroundColor DarkGray
Write-Host "  Altops DSA Audit" -ForegroundColor White
Write-Host ("=" * 72) -ForegroundColor DarkGray

foreach ($f in $findings) {
    $col = $colors[$f.Severity]
    Write-Host ""
    Write-Host "[$($f.Id)] $($f.Severity)  $($f.File):$($f.Line)" -ForegroundColor $col
    Write-Host "  $($f.Desc)" -ForegroundColor White
    Write-Host "  >> $($f.Match)" -ForegroundColor DarkGray
    Write-Host "  FIX: $($f.Note)" -ForegroundColor DarkGreen
}

Write-Host ""
Write-Host ("=" * 72) -ForegroundColor DarkGray

# Summary counts per severity
$counts = $findings | Group-Object Severity | Sort-Object { $sevOrder[$_.Name] }
$summary = ($counts | ForEach-Object { "$($_.Count) $($_.Name)" }) -join "  |  "
Write-Host "  Total: $($findings.Count) finding(s)   $summary" -ForegroundColor White
Write-Host ("=" * 72) -ForegroundColor DarkGray
Write-Host ""

if ($Fix) {
    Write-Host "[-Fix] Auto-fix is not implemented — findings require manual review." -ForegroundColor Yellow
}

exit $findings.Count
