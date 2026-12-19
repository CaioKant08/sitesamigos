# EMBARALHA O VIDEO DA MAQUINA DO TEMPO
# Gera um arquivo .cofre que nao abre como video. O site so desembaralha
# depois da data de liberacao (js/cofre.js). Criptografia AES-256-CBC:
# o arquivo tem 16 bytes de IV no comeco e o video cifrado depois.
#
# Uso (PowerShell):
#   powershell -ExecutionPolicy Bypass -File embaralhar-video.ps1 `
#     -Entrada originais\heitor\maquina-do-tempo.mp4 `
#     -Saida heitor\videos\maquina-do-tempo.cofre
#
# Sem -Chave, cria uma chave nova e mostra a linha para o conteudo.js.
# Com -Chave <64 caracteres hex>, reaproveita a chave que o site ja usa.
# O .mp4 sem embaralhar NUNCA vai para a pasta do site nem para o git.

param(
  [Parameter(Mandatory = $true)][string]$Entrada,
  [Parameter(Mandatory = $true)][string]$Saida,
  [string]$Chave = ""
)

$ErrorActionPreference = "Stop"

if ($Chave -eq "") {
  $bytesChave = New-Object byte[] 32
  [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytesChave)
} else {
  if ($Chave -notmatch '^[0-9a-fA-F]{64}$') { throw "A chave precisa ter 64 caracteres hexadecimais." }
  $bytesChave = New-Object byte[] 32
  for ($i = 0; $i -lt 32; $i++) { $bytesChave[$i] = [Convert]::ToByte($Chave.Substring($i * 2, 2), 16) }
}

$caminhoEntrada = (Resolve-Path $Entrada).Path
$video = [System.IO.File]::ReadAllBytes($caminhoEntrada)

$aes = [System.Security.Cryptography.Aes]::Create()
$aes.KeySize = 256
$aes.Mode = [System.Security.Cryptography.CipherMode]::CBC
$aes.Padding = [System.Security.Cryptography.PaddingMode]::PKCS7
$aes.Key = $bytesChave
$aes.GenerateIV()

$cifrado = $aes.CreateEncryptor().TransformFinalBlock($video, 0, $video.Length)

$caminhoSaida = [System.IO.Path]::GetFullPath([System.IO.Path]::Combine((Get-Location).Path, $Saida))
$pastaSaida = Split-Path -Parent $caminhoSaida
if (-not (Test-Path $pastaSaida)) { New-Item -ItemType Directory -Path $pastaSaida | Out-Null }

$fluxo = [System.IO.File]::Create($caminhoSaida)
$fluxo.Write($aes.IV, 0, $aes.IV.Length)
$fluxo.Write($cifrado, 0, $cifrado.Length)
$fluxo.Close()

$hex = -join ($bytesChave | ForEach-Object { $_.ToString("x2") })
Write-Output ("Pronto: " + $caminhoSaida + " (" + [math]::Round((Get-Item $caminhoSaida).Length / 1MB, 1) + " MB)")
Write-Output ("Linha para o conteudo.js:  chaveMaquina: `"" + $hex + "`",")
