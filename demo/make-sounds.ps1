# Makes sounds.js: letter sounds (from IPA) and words, using the Windows voice.
# Replace any clip later with a parent's own recording.
Add-Type -AssemblyName System.Speech
$s = New-Object System.Speech.Synthesis.SpeechSynthesizer
$s.GetInstalledVoices() | ForEach-Object { Write-Output ("voice: " + $_.VoiceInfo.Name + " " + $_.VoiceInfo.Culture) }
$v = $s.GetInstalledVoices() | Where-Object { $_.VoiceInfo.Name -match 'Zira' } | Select-Object -First 1
if ($v) { $s.SelectVoice($v.VoiceInfo.Name) }
$fmt = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(16000, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)
$ipa = [ordered]@{ s='s'; u=[string][char]0x28C; n='n'; p='p'; i=[string][char]0x26A; g=[string][char]0x261; f='f'; r=[string][char]0x279; o=[string][char]0x251; sh=[string][char]0x283; m='m'; b='b'; e=[string][char]0x25B; l='l'; ch=('t'+[char]0x283) }
$out = @()
function Add-Clip($key, $inner) {
  $ms = New-Object System.IO.MemoryStream
  $s.SetOutputToAudioStream($ms, $fmt)
  $s.SpeakSsml("<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'>$inner</speak>")
  $s.SetOutputToNull()
  $b = $ms.ToArray(); $n = [int]($b.Length / 2)
  $a = New-Object 'int16[]' $n; [Buffer]::BlockCopy($b, 0, $a, 0, $n * 2)
  $peak = 0; $first = -1; $last = 0
  for ($k = 0; $k -lt $n; $k++) { $x = [Math]::Abs([int]$a[$k]); if ($x -gt $peak) { $peak = $x }; if ($x -gt 150) { if ($first -lt 0) { $first = $k }; $last = $k } }
  if ($first -lt 0) { Write-Output "$key SILENT"; return }
  $from = [Math]::Max(0, $first - 300); $to = [Math]::Min($n - 1, $last + 600)
  $len = ($to - $from + 1) * 2
  $cut = New-Object 'byte[]' $len; [Buffer]::BlockCopy($b, $from * 2, $cut, 0, $len)
  Write-Output ("{0,-6} {1:n2}s peak {2}" -f $key, ($len / 32000), $peak)
  $script:out += "  '$key': '" + [Convert]::ToBase64String($cut) + "'"
}
foreach ($k in $ipa.Keys) { Add-Clip $k ("<prosody rate='x-slow'><phoneme alphabet='ipa' ph='" + $ipa[$k] + "'>" + $k + "</phoneme></prosody>") }
foreach ($w in 'sun','pig','frog','fish') { Add-Clip ("w-" + $w) "<prosody rate='slow'>$w</prosody>" }
Add-Clip 'yay' 'You did it!'
$js = "// 16 kHz mono 16-bit PCM, base64. Made by make-sounds.ps1`nwindow.SOUNDS = {`n" + ($out -join ",`n") + "`n};`n"
[IO.File]::WriteAllText((Join-Path $PSScriptRoot 'sounds.js'), $js)
