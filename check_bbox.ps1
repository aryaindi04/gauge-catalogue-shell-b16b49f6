Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Image]::FromFile('public\assets\gauge16-logo.png')
$bmp = new-object System.Drawing.Bitmap($img)
$width = $bmp.Width
$height = $bmp.Height
$minX = $width; $minY = $height; $maxX = 0; $maxY = 0;
for ($y = 0; $y -lt $height; $y++) {
    for ($x = 0; $x -lt $width; $x++) {
        $alpha = $bmp.GetPixel($x, $y).A
        if ($alpha -gt 0) {
            if ($x -lt $minX) { $minX = $x }
            if ($x -gt $maxX) { $maxX = $x }
            if ($y -lt $minY) { $minY = $y }
            if ($y -gt $maxY) { $maxY = $y }
        }
    }
}
Write-Output "Image Size: ${width}x${height}"
Write-Output "Bounding Box: $minX $minY $maxX $maxY"
