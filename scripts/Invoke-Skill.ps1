<#
.SYNOPSIS
PowerShell runner for standalone skill repository dat-customer-rfm-ltv-clustering.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/dat-customer-rfm-ltv-clustering'
)

$ErrorActionPreference = 'Stop'
$SkillId = '212'
$SkillSlug = 'dat-customer-rfm-ltv-clustering'
$RepoUrl = 'https://github.com/vbc-official/dat-customer-rfm-ltv-clustering.git'

$RequiredInputs = @(
    @{ Field = 'Order Transaction Table'; Detail = 'customer_id, order_id, order_date, net_order_value (excluding tax/refunds).' },
    @{ Field = 'Snapshot Date'; Detail = 'Reference ''as-of'' date for Recency calculation.' },
    @{ Field = 'Lookback Window'; Detail = 'Historical window (e.g., trailing 12 or 24 months) for F and M.' },
    @{ Field = 'Business Actions'; Detail = 'Intended marketing/CRM actions per segment (VIP, win-back, onboarding).' }
)
$Checklist = @(
    'Customer-level RFM metrics and scores table as of the snapshot date.',
    'Segment summary table (Customer Count, % Users, Total Revenue, % Revenue, Median R/F/M).',
    'LTV quartile concentration breakdown.',
    'Actionable CRM playbook mapping each segment to a target campaign strategy.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Customer Segmentation Using RFM Scoring and LTV Quartiles'
            Category = 'Data Analytics & Spreadsheets'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
