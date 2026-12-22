# Speaks every clip listed in words.js with the Windows voice, then packs them into sounds.js and talk.js.
# Run:  powershell -ExecutionPolicy Bypass -File tools\make-sounds.ps1
Add-Type -AssemblyName System.Speech
$tmp = Join-Path $env:TEMP 'sound-theatre-clips'
New-Item -ItemType Directory -Force $tmp | Out-Null
$list = Join-Path $tmp 'list.json'
node (Join-Path $PSScriptRoot 'pack.js') list $list
$clips = [IO.File]::ReadAllText($list) | ConvertFrom-Json
$s = New-Object System.Speech.Synthesis.SpeechSynthesizer
$s.SelectVoice('Microsoft Zira Desktop')
$fmt = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(16000, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)
foreach ($c in $clips) {
  $x = [Security.SecurityElement]::Escape($c.text)
  $in = switch ($c.kind) {
    'ipa'  { "<prosody rate='x-slow'><phoneme alphabet='ipa' ph='$x'>a</phoneme></prosody>" }
    'word' { "<prosody rate='slow'>$x</prosody>" }
    default { "<prosody rate='-15%'>$x</prosody>" }
  }
  $ms = New-Object IO.MemoryStream
  $s.SetOutputToAudioStream($ms, $fmt)
  try { $s.SpeakSsml("<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'>$in</speak>") } catch { Write-Output "FAILED $($c.key): $($_.Exception.Message)" }
  $s.SetOutputToNull()
  [IO.File]::WriteAllBytes((Join-Path $tmp ($c.key + '.pcm')), $ms.ToArray())
}
node (Join-Path $PSScriptRoot 'pack.js') pack $tmp
