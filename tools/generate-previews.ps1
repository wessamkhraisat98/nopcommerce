$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$rootDir = Split-Path $PSScriptRoot -Parent
$catalogPath = Join-Path $rootDir 'store-data\catalog.json'
$outDir = Join-Path $rootDir 'store-data\images'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$catalog = [IO.File]::ReadAllText($catalogPath, [Text.Encoding]::UTF8) | ConvertFrom-Json

function Parse-HexColor([string]$hex, [int]$alpha = 255) {
    $h = $hex.TrimStart('#')
    $r = [Convert]::ToInt32($h.Substring(0, 2), 16)
    $g = [Convert]::ToInt32($h.Substring(2, 2), 16)
    $b = [Convert]::ToInt32($h.Substring(4, 2), 16)
    return [System.Drawing.Color]::FromArgb($alpha, $r, $g, $b)
}

function New-RoundedRectPath([float]$x, [float]$y, [float]$w, [float]$h, [float]$r) {
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $d = $r * 2
    if ($d -gt $w) { $d = $w }
    if ($d -gt $h) { $d = $h }
    $path.AddArc($x, $y, $d, $d, 180, 90)
    $path.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
    $path.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
    $path.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
    $path.CloseFigure()
    return $path
}

function Fill-RoundedRect($g, $brush, [float]$x, [float]$y, [float]$w, [float]$h, [float]$r) {
    $p = New-RoundedRectPath $x $y $w $h $r
    $g.FillPath($brush, $p)
    $p.Dispose()
}

function Draw-RoundedRect($g, $pen, [float]$x, [float]$y, [float]$w, [float]$h, [float]$r) {
    $p = New-RoundedRectPath $x $y $w $h $r
    $g.DrawPath($pen, $p)
    $p.Dispose()
}

function Render-ScriptPreview($product, [string]$filePath) {
    $W = 960; $H = 640
    $bmp = New-Object System.Drawing.Bitmap($W, $H, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::ClearTypeGridFit
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic

    $accent = Parse-HexColor $product.accent 255
    $accentGlow = Parse-HexColor $product.accent 56
    $accentSoft = Parse-HexColor $product.accent 32
    $accentBorder = Parse-HexColor $product.accent 130
    $bgDark1 = Parse-HexColor '#070B16' 255
    $bgDark2 = Parse-HexColor '#0F172A' 255
    $cardBg = Parse-HexColor '#111A2E' 255
    $panelBg = Parse-HexColor '#162038' 255
    $panelAlt = Parse-HexColor '#1C2944' 255
    $borderSubtle = Parse-HexColor '#273553' 220
    $textPrimary = Parse-HexColor '#F8FAFC' 255
    $textMuted = Parse-HexColor '#94A3B8' 255
    $textDim = Parse-HexColor '#64748B' 255

    # Background gradient
    $bgBrush = [System.Drawing.Drawing2D.LinearGradientBrush]::new(
        [System.Drawing.Point]::new(0, 0),
        [System.Drawing.Point]::new([int]$W, [int]$H),
        $bgDark1, $bgDark2)
    $g.FillRectangle($bgBrush, 0, 0, $W, $H)
    $bgBrush.Dispose()

    # Subtle grid pattern
    $gridPen = New-Object System.Drawing.Pen((Parse-HexColor '#1E293B' 75), 1)
    for ($gx = 0; $gx -lt $W; $gx += 48) { $g.DrawLine($gridPen, $gx, 0, $gx, $H) }
    for ($gy = 0; $gy -lt $H; $gy += 48) { $g.DrawLine($gridPen, 0, $gy, $W, $gy) }
    $gridPen.Dispose()

    # Ambient radial glow top-right and bottom-left
    $glowPath = New-Object System.Drawing.Drawing2D.GraphicsPath
    $glowPath.AddEllipse(480, -140, 620, 480)
    $glowBrush = New-Object System.Drawing.Drawing2D.PathGradientBrush($glowPath)
    $glowBrush.CenterColor = $accentGlow
    $glowBrush.SurroundColors = @([System.Drawing.Color]::FromArgb(0, $accent.R, $accent.G, $accent.B))
    $g.FillPath($glowBrush, $glowPath)
    $glowBrush.Dispose(); $glowPath.Dispose()

    $glowPath2 = New-Object System.Drawing.Drawing2D.GraphicsPath
    $glowPath2.AddEllipse(-160, 320, 520, 420)
    $glowBrush2 = New-Object System.Drawing.Drawing2D.PathGradientBrush($glowPath2)
    $glowBrush2.CenterColor = (Parse-HexColor '#22D3EE' 34)
    $glowBrush2.SurroundColors = @([System.Drawing.Color]::FromArgb(0, 34, 211, 238))
    $g.FillPath($glowBrush2, $glowPath2)
    $glowBrush2.Dispose(); $glowPath2.Dispose()

    # Browser Mockup Frame
    $bx = 44; $by = 36; $bw = 872; $bh = 446
    $shadowBrush = New-Object System.Drawing.SolidBrush((Parse-HexColor '#020617' 165))
    Fill-RoundedRect $g $shadowBrush ($bx + 6) ($by + 12) $bw $bh 18
    $shadowBrush.Dispose()

    $winBrush = New-Object System.Drawing.SolidBrush($cardBg)
    Fill-RoundedRect $g $winBrush $bx $by $bw $bh 16
    $winBrush.Dispose()

    # Browser Top Chrome
    $chromeBrush = New-Object System.Drawing.SolidBrush((Parse-HexColor '#0C1324' 255))
    Fill-RoundedRect $g $chromeBrush $bx $by $bw 42 16
    $g.FillRectangle($chromeBrush, $bx, $by + 24, $bw, 18)
    $chromeBrush.Dispose()

    # Traffic lights
    $cRed = New-Object System.Drawing.SolidBrush((Parse-HexColor '#EF4444' 230))
    $cYel = New-Object System.Drawing.SolidBrush((Parse-HexColor '#F59E0B' 230))
    $cGrn = New-Object System.Drawing.SolidBrush((Parse-HexColor '#10B981' 230))
    $g.FillEllipse($cRed, $bx + 18, $by + 15, 11, 11)
    $g.FillEllipse($cYel, $bx + 36, $by + 15, 11, 11)
    $g.FillEllipse($cGrn, $bx + 54, $by + 15, 11, 11)
    $cRed.Dispose(); $cYel.Dispose(); $cGrn.Dispose()

    # URL Bar
    $urlBrush = New-Object System.Drawing.SolidBrush((Parse-HexColor '#17223B' 255))
    Fill-RoundedRect $g $urlBrush ($bx + 150) ($by + 9) 540 24 8
    $urlBrush.Dispose()

    $fontMonoSm = New-Object System.Drawing.Font('Consolas', 9.5, [System.Drawing.FontStyle]::Regular)
    $fontMonoBold = New-Object System.Drawing.Font('Consolas', 9.5, [System.Drawing.FontStyle]::Bold)
    $fontTitle = New-Object System.Drawing.Font('Segoe UI', 19, [System.Drawing.FontStyle]::Bold)
    $fontSub = New-Object System.Drawing.Font('Segoe UI', 10.5, [System.Drawing.FontStyle]::Regular)
    $fontBadge = New-Object System.Drawing.Font('Segoe UI', 9, [System.Drawing.FontStyle]::Bold)
    $fontUiHead = New-Object System.Drawing.Font('Segoe UI', 12, [System.Drawing.FontStyle]::Bold)
    $fontUiKpi = New-Object System.Drawing.Font('Segoe UI', 17, [System.Drawing.FontStyle]::Bold)
    $fontUiMicro = New-Object System.Drawing.Font('Segoe UI', 8.5, [System.Drawing.FontStyle]::Regular)

    $brText = New-Object System.Drawing.SolidBrush($textPrimary)
    $brMuted = New-Object System.Drawing.SolidBrush($textMuted)
    $brDim = New-Object System.Drawing.SolidBrush($textDim)
    $brAccent = New-Object System.Drawing.SolidBrush($accent)
    $brAccentSoft = New-Object System.Drawing.SolidBrush($accentSoft)
    $brPanel = New-Object System.Drawing.SolidBrush($panelBg)
    $brPanelAlt = New-Object System.Drawing.SolidBrush($panelAlt)
    $brDarkPill = New-Object System.Drawing.SolidBrush((Parse-HexColor '#0C1324' 235))
    $penBorder = New-Object System.Drawing.Pen($borderSubtle, 1)
    $penAccent = New-Object System.Drawing.Pen($accentBorder, 1.5)

    $shortSlug = $product.slug
    if ($shortSlug.Length -gt 38) { $shortSlug = $shortSlug.Substring(0, 38) }
    $g.DrawString("https://preview.codevault.io/$shortSlug", $fontMonoSm, $brMuted, ($bx + 166), ($by + 13))

    # Version pill top-right of browser
    Fill-RoundedRect $g $brAccentSoft ($bx + $bw - 98) ($by + 9) 80 24 8
    Draw-RoundedRect $g $penAccent ($bx + $bw - 98) ($by + 9) 80 24 8
    $g.DrawString("$($product.version)", $fontMonoBold, $brAccent, ($bx + $bw - 76), ($by + 13))

    # Divider under chrome
    $g.DrawLine($penBorder, $bx, $by + 42, $bx + $bw, $by + 42)

    # Inner Viewport Area
    $vx = $bx + 20; $vy = $by + 58; $vw = $bw - 40; $vh = $bh - 74
    $seed = [int]$product.index

    # Draw tailored UI scene per category
    if ($product.category -eq 'ecommerce-scripts') {
        # Storefront Navbar
        Fill-RoundedRect $g $brPanel $vx $vy $vw 36 8
        $g.FillEllipse($brAccent, $vx + 12, $vy + 10, 16, 16)
        $g.DrawString($product.name.Split([char]0x2014)[0].Trim(), $fontBadge, $brText, $vx + 36, $vy + 10)
        for ($n = 0; $n -lt 4; $n++) {
            Fill-RoundedRect $g $brPanelAlt ($vx + 220 + $n * 82) ($vy + 12) 60 12 4
        }
        Fill-RoundedRect $g $brAccent ($vx + $vw - 92) ($vy + 7) 80 22 6
        $g.DrawString("Cart (3)", $fontUiMicro, (New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)), $vx + $vw - 74, $vy + 11)

        # Store Hero Banner
        $hy = $vy + 48
        $heroBrush = [System.Drawing.Drawing2D.LinearGradientBrush]::new(
            [System.Drawing.Point]::new([int]$vx, [int]$hy),
            [System.Drawing.Point]::new([int]($vx + $vw), [int]($hy + 118)),
            (Parse-HexColor $product.accent 72), (Parse-HexColor '#162038' 255))
        Fill-RoundedRect $g $heroBrush $vx $hy $vw 116 12
        Draw-RoundedRect $g $penAccent $vx $hy $vw 116 12
        $heroBrush.Dispose()

        $brandPart = $product.name.Split([char]0x2014)[0].Trim()
        $g.DrawString("FEATURED STOREFRONT", $fontMonoBold, $brAccent, $vx + 22, $hy + 18)
        $g.DrawString($brandPart, $fontUiHead, $brText, $vx + 22, $hy + 40)
        Fill-RoundedRect $g $brPanelAlt ($vx + 22) ($hy + 68) 280 10 4
        Fill-RoundedRect $g $brAccent ($vx + 22) ($hy + 86) 110 20 6
        # Mini preview box on hero right
        Fill-RoundedRect $g $brPanel ($vx + $vw - 220) ($hy + 14) 198 88 10
        Draw-RoundedRect $g $penBorder ($vx + $vw - 220) ($hy + 14) 198 88 10
        $g.DrawString("Conversion +34%", $fontBadge, $brAccent, $vx + $vw - 204, $hy + 28)
        $g.DrawString("`$$(28 + ($seed * 7) % 64),920", $fontUiKpi, $brText, $vx + $vw - 204, $hy + 50)

        # 4 Product Cards Grid
        $gy = $hy + 130
        $cardW = 196; $gap = 16
        for ($i = 0; $i -lt 4; $i++) {
            $cx = $vx + $i * ($cardW + $gap)
            Fill-RoundedRect $g $brPanel $cx $gy $cardW 192 10
            Draw-RoundedRect $g $penBorder $cx $gy $cardW 192 10
            $thumbAlpha = 45 + (($seed + $i * 19) % 55)
            $thumbBrush = New-Object System.Drawing.SolidBrush((Parse-HexColor $product.accent $thumbAlpha))
            Fill-RoundedRect $g $thumbBrush ($cx + 10) ($gy + 10) ($cardW - 20) 94 8
            $thumbBrush.Dispose()
            # Price pill inside thumb
            Fill-RoundedRect $g $brDarkPill ($cx + $cardW - 68) ($gy + 18) 50 20 6
            $pVal = 29 + (($seed * 7 + $i * 23) % 140)
            $g.DrawString("`$$pVal", $fontMonoBold, $brText, $cx + $cardW - 60, $gy + 20)
            # Lines
            Fill-RoundedRect $g $brPanelAlt ($cx + 12) ($gy + 116) 128 11 4
            Fill-RoundedRect $g $brPanelAlt ($cx + 12) ($gy + 134) 90 9 4
            Fill-RoundedRect $g $brAccentSoft ($cx + 12) ($gy + 154) ($cardW - 24) 24 6
            $g.DrawString("Add to Cart", $fontUiMicro, $brAccent, $cx + 62, $gy + 159)
        }
    }
    elseif ($product.category -eq 'saas-dashboards') {
        # Left Sidebar
        $sideW = 168
        Fill-RoundedRect $g $brPanel $vx $vy $sideW $vh 10
        Draw-RoundedRect $g $penBorder $vx $vy $sideW $vh 10
        $g.FillEllipse($brAccent, $vx + 14, $vy + 14, 18, 18)
        $g.DrawString("Workspace", $fontBadge, $brText, $vx + 40, $vy + 16)
        for ($m = 0; $m -lt 7; $m++) {
            $my = $vy + 54 + $m * 36
            if ($m -eq ($seed % 4)) {
                Fill-RoundedRect $g $brAccentSoft ($vx + 10) $my ($sideW - 20) 28 7
                Fill-RoundedRect $g $brAccent ($vx + 18) ($my + 9) 10 10 3
            } else {
                Fill-RoundedRect $g $brPanelAlt ($vx + 18) ($my + 9) 10 10 3
            }
            Fill-RoundedRect $g $brPanelAlt ($vx + 38) ($my + 10) (88 + ($m * 7) % 34) 8 4
        }

        # Main Dashboard Panel
        $mx = $vx + $sideW + 16; $mw = $vw - $sideW - 16
        # Top 3 KPI Cards
        $kpiW = [math]::Floor(($mw - 24) / 3)
        $kpiLabels = @("MONTHLY MRR", "ACTIVE USERS", "SYSTEM UPTIME")
        $kpiVals = @("`$$(42 + ($seed * 5) % 85)k", "$(12 + ($seed * 3) % 48).4k", "99.98%")
        for ($k = 0; $k -lt 3; $k++) {
            $kx = $mx + $k * ($kpiW + 12)
            Fill-RoundedRect $g $brPanel $kx $vy $kpiW 84 10
            Draw-RoundedRect $g $penBorder $kx $vy $kpiW 84 10
            $g.DrawString($kpiLabels[$k], $fontUiMicro, $brDim, $kx + 14, $vy + 14)
            $g.DrawString($kpiVals[$k], $fontUiKpi, $brText, $kx + 14, $vy + 34)
            $g.DrawString("+$(11 + ($seed + $k * 6) % 28)%", $fontMonoBold, $brAccent, $kx + $kpiW - 56, $vy + 14)
        }

        # Analytics Chart Area
        $cy = $vy + 98; $ch = 162
        Fill-RoundedRect $g $brPanel $mx $cy $mw $ch 10
        Draw-RoundedRect $g $penBorder $mx $cy $mw $ch 10
        $g.DrawString("Live Performance & Telemetry", $fontBadge, $brText, $mx + 16, $cy + 14)
        # Bars + Trend Line
        $barCount = 12
        $barSpace = ($mw - 48) / $barCount
        $pts = New-Object System.Collections.Generic.List[System.Drawing.PointF]
        for ($b = 0; $b -lt $barCount; $b++) {
            $bhVal = 28 + (($seed * 13 + $b * 29 + ($b * $b * 5)) % 88)
            $barX = [float]($mx + 24 + $b * $barSpace)
            $barY = [float]($cy + $ch - 18 - $bhVal)
            $barBrush = New-Object System.Drawing.SolidBrush((Parse-HexColor $product.accent (80 + ($b * 12))))
            Fill-RoundedRect $g $barBrush $barX $barY ([float]($barSpace - 12)) $bhVal 4
            $barBrush.Dispose()
            $pts.Add((New-Object System.Drawing.PointF(($barX + ($barSpace - 12)/2), ($barY - 6))))
        }
        $trendPen = New-Object System.Drawing.Pen((Parse-HexColor '#22D3EE' 230), 2.5)
        $g.DrawCurve($trendPen, $pts.ToArray())
        $trendPen.Dispose()

        # Bottom Data Table
        $ty = $cy + $ch + 14; $th = $vh - 274
        Fill-RoundedRect $g $brPanel $mx $ty $mw $th 10
        Draw-RoundedRect $g $penBorder $mx $ty $mw $th 10
        for ($r = 0; $r -lt 3; $r++) {
            $ry = $ty + 14 + $r * 28
            Fill-RoundedRect $g $brPanelAlt ($mx + 16) $ry 120 12 4
            Fill-RoundedRect $g $brPanelAlt ($mx + 160) $ry 180 12 4
            Fill-RoundedRect $g $brAccentSoft ($mx + $mw - 96) ($ry - 2) 76 16 6
        }
    }
    elseif ($product.category -eq 'booking-lms-portals') {
        # Top Search / Portal Bar
        Fill-RoundedRect $g $brPanel $vx $vy $vw 52 10
        Draw-RoundedRect $g $penBorder $vx $vy $vw 52 10
        $g.DrawString("Discover & Book Instantly", $fontBadge, $brText, $vx + 18, $vy + 17)
        Fill-RoundedRect $g $brPanelAlt ($vx + 220) ($vy + 11) 210 30 7
        Fill-RoundedRect $g $brPanelAlt ($vx + 442) ($vy + 11) 150 30 7
        Fill-RoundedRect $g $brAccent ($vx + $vw - 124) ($vy + 11) 110 30 7
        $g.DrawString("Search", $fontBadge, (New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)), $vx + $vw - 92, $vy + 17)

        # Split View: Left Featured Course/Booking Cards + Right Schedule Calendar
        $leftW = 524; $ly = $vy + 66; $lh = $vh - 66
        $cardH = 92
        for ($i = 0; $i -lt 3; $i++) {
            $ry = $ly + $i * ($cardH + 12)
            Fill-RoundedRect $g $brPanel $vx $ry $leftW $cardH 10
            Draw-RoundedRect $g $penBorder $vx $ry $leftW $cardH 10
            $tBrush = New-Object System.Drawing.SolidBrush((Parse-HexColor $product.accent (60 + $i * 25)))
            Fill-RoundedRect $g $tBrush ($vx + 12) ($ry + 12) 110 68 8
            $tBrush.Dispose()
            Fill-RoundedRect $g $brPanelAlt ($vx + 138) ($ry + 18) 210 13 4
            Fill-RoundedRect $g $brPanelAlt ($vx + 138) ($ry + 40) 150 10 4
            Fill-RoundedRect $g $brAccentSoft ($vx + 138) ($ry + 58) 88 18 6
            $g.DrawString("4.$(8 + ($i % 2)) ★", $fontMonoBold, $brAccent, $vx + $leftW - 72, $ry + 18)
            Fill-RoundedRect $g $brAccent ($vx + $leftW - 92) ($ry + 52) 76 24 6
            $g.DrawString("Book", $fontUiMicro, (New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)), $vx + $leftW - 68, $ry + 57)
        }

        # Right Schedule / Calendar Panel
        $rx = $vx + $leftW + 16; $rw = $vw - $leftW - 16
        Fill-RoundedRect $g $brPanel $rx $ly $rw $lh 10
        Draw-RoundedRect $g $penAccent $rx $ly $rw $lh 10
        $g.DrawString("Live Availability", $fontBadge, $brText, $rx + 16, $ly + 16)
        $g.DrawString("Instant Confirmation", $fontUiMicro, $brAccent, $rx + 16, $ly + 36)
        # Calendar grid 5x4
        for ($row = 0; $row -lt 4; $row++) {
            for ($col = 0; $col -lt 5; $col++) {
                $dx = $rx + 16 + $col * 52
                $dy = $ly + 66 + $row * 42
                $isActive = (($row * 5 + $col) -eq ($seed % 14 + 3))
                if ($isActive) {
                    Fill-RoundedRect $g $brAccent $dx $dy 42 32 7
                } else {
                    Fill-RoundedRect $g $brPanelAlt $dx $dy 42 32 7
                }
            }
        }
        Fill-RoundedRect $g $brAccentSoft ($rx + 16) ($ly + $lh - 54) ($rw - 32) 38 8
        $g.DrawString("10:30 AM  ·  Slot Available", $fontMonoBold, $brAccent, $rx + 32, $ly + $lh - 42)
    }
    else {
        # Corporate, Portfolio & Landing Kits: Editorial Hero + Bento Grid
        Fill-RoundedRect $g $brPanel $vx $vy $vw 34 8
        $g.FillEllipse($brAccent, $vx + 14, $vy + 9, 16, 16)
        for ($n = 0; $n -lt 4; $n++) { Fill-RoundedRect $g $brPanelAlt ($vx + 240 + $n * 76) ($vy + 12) 54 10 4 }
        Fill-RoundedRect $g $brAccent ($vx + $vw - 96) ($vy + 6) 84 22 6

        # Centered Editorial Hero
        $hy = $vy + 48
        $heroBrush = [System.Drawing.Drawing2D.LinearGradientBrush]::new(
            [System.Drawing.Point]::new([int]$vx, [int]$hy),
            [System.Drawing.Point]::new([int]($vx + $vw), [int]($hy + 146)),
            (Parse-HexColor $product.accent 66), (Parse-HexColor '#0F172A' 255))
        Fill-RoundedRect $g $heroBrush $vx $hy $vw 148 14
        Draw-RoundedRect $g $penAccent $vx $hy $vw 148 14
        $heroBrush.Dispose()

        $brandPart = $product.name.Split([char]0x2014)[0].Trim()
        $g.DrawString("PRODUCTION WEBSITE KIT  ·  100/100 LIGHTHOUSE", $fontMonoBold, $brAccent, $vx + 28, $hy + 22)
        $g.DrawString($brandPart, $fontTitle, $brText, $vx + 28, $hy + 46)
        Fill-RoundedRect $g $brPanelAlt ($vx + 28) ($hy + 88) 380 11 4
        Fill-RoundedRect $g $brAccent ($vx + 28) ($hy + 110) 130 24 7
        Fill-RoundedRect $g $brPanel ($vx + 170) ($hy + 110) 118 24 7
        Draw-RoundedRect $g $penBorder ($vx + 170) ($hy + 110) 118 24 7

        # Bento 3-column showcase
        $by2 = $hy + 162; $bh2 = $vh - 210
        $w1 = 340; $w2 = 236; $w3 = $vw - $w1 - $w2 - 28
        Fill-RoundedRect $g $brPanel $vx $by2 $w1 $bh2 12
        Draw-RoundedRect $g $penBorder $vx $by2 $w1 $bh2 12
        $g.DrawString("Modular Sections", $fontBadge, $brText, $vx + 18, $by2 + 16)
        Fill-RoundedRect $g $brAccentSoft ($vx + 18) ($by2 + 44) ($w1 - 36) ($bh2 - 62) 8

        $x2 = $vx + $w1 + 14
        Fill-RoundedRect $g $brPanel $x2 $by2 $w2 $bh2 12
        Draw-RoundedRect $g $penBorder $x2 $by2 $w2 $bh2 12
        $g.DrawString("RTL + Dark Mode", $fontBadge, $brAccent, $x2 + 16, $by2 + 16)
        Fill-RoundedRect $g $brPanelAlt ($x2 + 16) ($by2 + 48) ($w2 - 32) 32 6
        Fill-RoundedRect $g $brPanelAlt ($x2 + 16) ($by2 + 90) ($w2 - 32) 32 6

        $x3 = $x2 + $w2 + 14
        Fill-RoundedRect $g $brPanel $x3 $by2 $w3 $bh2 12
        Draw-RoundedRect $g $penBorder $x3 $by2 $w3 $bh2 12
        $g.DrawString("Clean Code", $fontBadge, $brText, $x3 + 16, $by2 + 16)
        $g.DrawString("<CodeVault/>", $fontMonoBold, $brAccent, $x3 + 16, $by2 + 52)
        Fill-RoundedRect $g $brPanelAlt ($x3 + 16) ($by2 + 84) ($w3 - 32) 12 4
        Fill-RoundedRect $g $brPanelAlt ($x3 + 16) ($by2 + 104) ($w3 - 58) 12 4
    }

    # Crisp Browser Outer Border
    Draw-RoundedRect $g $penBorder $bx $by $bw $bh 16

    # Bottom Metadata Strip below Browser Frame
    $my = 500
    $displayTitle = $product.name
    if ($displayTitle.Length -gt 48) { $displayTitle = $displayTitle.Substring(0, 45) + '...' }
    $g.DrawString($displayTitle, $fontTitle, $brText, 44, $my)

    # Tech stack pills
    $px = 44; $py = 544
    foreach ($tech in $product.stack) {
        $sz = $g.MeasureString($tech, $fontBadge)
        $pw = [math]::Ceiling($sz.Width) + 22
        Fill-RoundedRect $g $brPanel $px $py $pw 28 8
        Draw-RoundedRect $g $penBorder $px $py $pw 28 8
        $g.DrawString($tech, $fontBadge, $brMuted, $px + 11, $py + 6)
        $px += $pw + 10
    }

    # Right Price & SKU badge
    $priceStr = "`$$($product.price)"
    $priceSz = $g.MeasureString($priceStr, $fontTitle)
    $priceW = [math]::Ceiling($priceSz.Width) + 34
    Fill-RoundedRect $g $brAccentSoft ($W - 44 - $priceW) ($my + 2) $priceW 44 12
    Draw-RoundedRect $g $penAccent ($W - 44 - $priceW) ($my + 2) $priceW 44 12
    $g.DrawString($priceStr, $fontTitle, $brText, ($W - 44 - $priceW + 16), ($my + 7))
    $g.DrawString("$($product.sku)  ·  $($product.license)", $fontMonoSm, $brDim, ($W - 310), 552)

    # Footer watermark line
    $g.DrawString("CODEVAULT MARKETPLACE  ·  PRODUCTION SOURCE CODE", $fontMonoSm, $brDim, 44, 594)

    $bmp.Save($filePath, [System.Drawing.Imaging.ImageFormat]::Png)

    # Dispose
    $fontMonoSm.Dispose(); $fontMonoBold.Dispose(); $fontTitle.Dispose(); $fontSub.Dispose()
    $fontBadge.Dispose(); $fontUiHead.Dispose(); $fontUiKpi.Dispose(); $fontUiMicro.Dispose()
    $brText.Dispose(); $brMuted.Dispose(); $brDim.Dispose(); $brAccent.Dispose(); $brAccentSoft.Dispose()
    $brPanel.Dispose(); $brPanelAlt.Dispose(); $brDarkPill.Dispose(); $penBorder.Dispose(); $penAccent.Dispose()
    $g.Dispose(); $bmp.Dispose()
}

# Generate all 60 product preview PNGs
$count = 0
foreach ($p in $catalog.products) {
    $file = Join-Path $outDir "$($p.sku).png"
    Render-ScriptPreview $p $file
    $count++
}

# Also generate crisp CodeVault Logo PNG for PDF invoices & Admin
$logoPath = Join-Path $outDir 'codevault-logo.png'
$lbmp = New-Object System.Drawing.Bitmap(320, 84, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$lg = [System.Drawing.Graphics]::FromImage($lbmp)
$lg.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$lg.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::ClearTypeGridFit
$lg.Clear([System.Drawing.Color]::Transparent)
$iconBrush = [System.Drawing.Drawing2D.LinearGradientBrush]::new(
    [System.Drawing.Point]::new(8, 12), [System.Drawing.Point]::new(68, 72),
    (Parse-HexColor '#6366F1' 255), (Parse-HexColor '#22D3EE' 255))
Fill-RoundedRect $lg $iconBrush 8 12 60 60 14
$iconBrush.Dispose()
$fCode = New-Object System.Drawing.Font('Consolas', 22, [System.Drawing.FontStyle]::Bold)
$fBrand = New-Object System.Drawing.Font('Segoe UI', 24, [System.Drawing.FontStyle]::Bold)
$fTag = New-Object System.Drawing.Font('Segoe UI', 9, [System.Drawing.FontStyle]::Bold)
$lg.DrawString("</>", $fCode, [System.Drawing.Brushes]::White, 13, 25)
$bSlate = New-Object System.Drawing.SolidBrush((Parse-HexColor '#0F172A' 255))
$bIndigo = New-Object System.Drawing.SolidBrush((Parse-HexColor '#6366F1' 255))
$lg.DrawString("CodeVault", $fBrand, $bSlate, 82, 12)
$lg.DrawString("WEBSITE SCRIPTS MARKETPLACE", $fTag, $bIndigo, 84, 52)
$lbmp.Save($logoPath, [System.Drawing.Imaging.ImageFormat]::Png)
$fCode.Dispose(); $fBrand.Dispose(); $fTag.Dispose(); $bSlate.Dispose(); $bIndigo.Dispose()
$lg.Dispose(); $lbmp.Dispose()

Write-Output "Rendered $count unique script mockup PNGs + codevault-logo.png in $outDir"
