Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Drawing.Drawing2D

$root = Resolve-Path (Join-Path $PSScriptRoot '..')
$source = Join-Path $PSScriptRoot 'ovela-welcome-screen-source.png'
$destination = Join-Path $PSScriptRoot 'ovela-welcome-social-1080.png'
$screenImage = [System.Drawing.Image]::FromFile($source)
$canvas = [System.Drawing.Bitmap]::new(1080, 1080, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g = [System.Drawing.Graphics]::FromImage($canvas)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
$g.Clear([System.Drawing.Color]::White)

function New-RoundedPath([float]$x, [float]$y, [float]$w, [float]$h, [float]$r) {
  $d = $r * 2
  $p = [System.Drawing.Drawing2D.GraphicsPath]::new()
  $p.AddArc($x, $y, $d, $d, 180, 90)
  $p.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $p.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
  $p.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $p.CloseFigure()
  return $p
}

$dx = 306.0
$dy = 54.0
$dw = 468.0
$dh = 972.0
$dr = 70.0

# Soft, low-contrast device shadow.
for ($i = 18; $i -ge 1; $i--) {
  $expand = 1.4 * $i
  $alpha = [int](2 + (16 * (1 - ($i / 19.0))))
  $shadowPath = New-RoundedPath ($dx + 2 - $expand) ($dy + 9 - $expand) ($dw + 2 * $expand) ($dh + 2 * $expand) ($dr + $expand)
  $shadowBrush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb($alpha, 38, 34, 54))
  $g.FillPath($shadowBrush, $shadowPath)
  $shadowBrush.Dispose(); $shadowPath.Dispose()
}

# Polished titanium outer rail with fine contrasting edges.
$devicePath = New-RoundedPath $dx $dy $dw $dh $dr
$metal = [System.Drawing.Drawing2D.LinearGradientBrush]::new([System.Drawing.RectangleF]::new($dx, $dy, $dw, $dh), [System.Drawing.Color]::White, [System.Drawing.Color]::White, 0.0)
$blend = [System.Drawing.Drawing2D.ColorBlend]::new()
$blend.Colors = [System.Drawing.Color[]]@(
  [System.Drawing.Color]::FromArgb(255, 62, 66, 73),
  [System.Drawing.Color]::FromArgb(255, 224, 228, 233),
  [System.Drawing.Color]::FromArgb(255, 118, 123, 130),
  [System.Drawing.Color]::FromArgb(255, 246, 247, 249),
  [System.Drawing.Color]::FromArgb(255, 88, 93, 100),
  [System.Drawing.Color]::FromArgb(255, 212, 216, 222),
  [System.Drawing.Color]::FromArgb(255, 92, 97, 104),
  [System.Drawing.Color]::FromArgb(255, 240, 242, 245),
  [System.Drawing.Color]::FromArgb(255, 62, 66, 73)
)
$blend.Positions = [single[]]@(0.0, 0.07, 0.15, 0.25, 0.40, 0.57, 0.73, 0.88, 1.0)
$metal.InterpolationColors = $blend
$g.FillPath($metal, $devicePath)
$edgePen = [System.Drawing.Pen]::new([System.Drawing.Color]::FromArgb(190, 75, 79, 86), 1.2)
$g.DrawPath($edgePen, $devicePath)

# Inner dark glass bezel and hairline screen rim.
$bezelX = $dx + 7.0; $bezelY = $dy + 7.0; $bezelW = $dw - 14.0; $bezelH = $dh - 14.0
$bezelPath = New-RoundedPath $bezelX $bezelY $bezelW $bezelH 64.0
$bezelBrush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 14, 15, 18))
$g.FillPath($bezelBrush, $bezelPath)
$screenX = $dx + 18.0; $screenY = $dy + 18.0; $screenW = 432.0
$screenH = $screenW * $screenImage.Height / $screenImage.Width
$screenPath = New-RoundedPath $screenX $screenY $screenW $screenH 53.0
$g.SetClip($screenPath)
$g.DrawImage($screenImage, [System.Drawing.RectangleF]::new($screenX, $screenY, $screenW, $screenH))
$g.ResetClip()

# iPhone status chrome, kept within the safe-area at the top of the original UI.
$whiteBrush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::White)
$statusFont = [System.Drawing.Font]::new('Arial', 10.2, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$g.DrawString('9:41', $statusFont, $whiteBrush, [single]($screenX + 24), [single]($screenY + 12))

# Cell bars.
$g.FillRectangle($whiteBrush, [single]($screenX + $screenW - 69), [single]($screenY + 20), 3.2, 5.0)
$g.FillRectangle($whiteBrush, [single]($screenX + $screenW - 64), [single]($screenY + 17), 3.2, 8.0)
$g.FillRectangle($whiteBrush, [single]($screenX + $screenW - 59), [single]($screenY + 14), 3.2, 11.0)
$g.FillRectangle($whiteBrush, [single]($screenX + $screenW - 54), [single]($screenY + 11), 3.2, 14.0)

# Compact Wi-Fi arcs and battery mark.
$statusPen = [System.Drawing.Pen]::new([System.Drawing.Color]::White, 1.5)
$g.DrawArc($statusPen, [single]($screenX + $screenW - 45), [single]($screenY + 11), 15, 13, 220, 100)
$g.DrawArc($statusPen, [single]($screenX + $screenW - 42), [single]($screenY + 15), 9, 8, 220, 100)
$g.FillEllipse($whiteBrush, [single]($screenX + $screenW - 37.5), [single]($screenY + 22), 2.6, 2.6)
$batteryPath = New-RoundedPath ([single]($screenX + $screenW - 26)) ([single]($screenY + 13)) 17 11 3.0
$batteryPen = [System.Drawing.Pen]::new([System.Drawing.Color]::White, 1.2)
$g.DrawPath($batteryPen, $batteryPath)
$g.FillRectangle($whiteBrush, [single]($screenX + $screenW - 24), [single]($screenY + 15), 12, 7)
$g.FillRectangle($whiteBrush, [single]($screenX + $screenW - 8), [single]($screenY + 16), 2, 5)

# Dynamic Island, with a restrained lens glint.
$islandX = $screenX + ($screenW - 112) / 2
$islandPath = New-RoundedPath $islandX ([single]($screenY + 9)) 112 31 15.5
$islandBrush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 4, 5, 8))
$g.FillPath($islandBrush, $islandPath)
$lensBrush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 18, 25, 47))
$lensRim = [System.Drawing.Pen]::new([System.Drawing.Color]::FromArgb(155, 70, 78, 100), 0.8)
$g.FillEllipse($lensBrush, [single]($islandX + 92), [single]($screenY + 19), 8.5, 8.5)
$g.DrawEllipse($lensRim, [single]($islandX + 92), [single]($screenY + 19), 8.5, 8.5)

# Bottom home indicator.
$indicator = New-RoundedPath ([single]($screenX + ($screenW - 106) / 2)) ([single]($screenY + $screenH - 20)) 106 4.2 2.1
$g.FillPath($whiteBrush, $indicator)

# Subtle hardware buttons with metallic highlights.
function Draw-SideButton([float]$x, [float]$y, [float]$w, [float]$h) {
  $path = New-RoundedPath $x $y $w $h ([Math]::Min(3.0, $w / 2))
  $fill = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 129, 134, 141))
  $line = [System.Drawing.Pen]::new([System.Drawing.Color]::FromArgb(210, 248, 249, 250), 0.9)
  $g.FillPath($fill, $path); $g.DrawPath($line, $path)
  $fill.Dispose(); $line.Dispose(); $path.Dispose()
}
Draw-SideButton ($dx - 2) ($dy + 193) 4 35
Draw-SideButton ($dx - 2) ($dy + 246) 4 51
Draw-SideButton ($dx - 2) ($dy + 308) 4 51
Draw-SideButton ($dx + $dw - 2) ($dy + 255) 4 76

# Final glass rails add a restrained, realistic metallic edge.
$innerPen = [System.Drawing.Pen]::new([System.Drawing.Color]::FromArgb(135, 255, 255, 255), 0.9)
$g.DrawPath($innerPen, $bezelPath)

$canvas.Save($destination, [System.Drawing.Imaging.ImageFormat]::Png)

foreach ($object in @($screenImage, $canvas, $g, $metal, $devicePath, $bezelPath, $screenPath, $screenPen, $bezelBrush, $whiteBrush, $statusFont, $statusPen, $batteryPath, $batteryPen, $islandPath, $islandBrush, $lensBrush, $lensRim, $indicator, $innerPen, $edgePen)) {
  if ($null -ne $object) { $object.Dispose() }
}
Write-Output $destination
