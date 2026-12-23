; Tosla Arena kurulumu. Derleme: makensis tosla.nsi  ->  Tosla-Arena-Kur.exe
; Oyunu içermez: masaüstüne, oyunun bağlantısını tarayıcının uygulama penceresinde açan simgeli bir kısayol koyar.
; Yönetici izni istemez; Windows ayarlarındaki uygulama listesinden kaldırılır.
Unicode true
Target amd64-unicode
SetCompressor /SOLID lzma
!include LogicLib.nsh
!include FileFunc.nsh
!define AD "Tosla Arena"
!define LINK "https://demirbassamettaha-ux.github.io/tosla-arena/"
!define KAL "Software\Microsoft\Windows\CurrentVersion\Uninstall\ToslaArena"
!define YOL "Software\Microsoft\Windows\CurrentVersion\App Paths"
Name "${AD}"
OutFile "Tosla-Arena-Kur.exe"
Icon "tosla-arena.ico"
UninstallIcon "tosla-arena.ico"
RequestExecutionLevel user
InstallDir "$LOCALAPPDATA\Programs\Tosla Arena"
SilentInstall silent
SilentUnInstall normal
VIProductVersion "1.0.0.0"
VIAddVersionKey "ProductName" "${AD}"
VIAddVersionKey "FileDescription" "${AD} kurulumu"
VIAddVersionKey "FileVersion" "1.0"
VIAddVersionKey "LegalCopyright" "${AD}"
Var T

!macro BUL DOSYA
  ${If} $T == ""
    ReadRegStr $T HKCU "${YOL}\${DOSYA}" ""
    ${If} $T == ""
      ReadRegStr $T HKLM "${YOL}\${DOSYA}" ""
    ${EndIf}
    ${If} $T != ""
    ${AndIfNot} ${FileExists} "$T"
      StrCpy $T ""
    ${EndIf}
  ${EndIf}
!macroend

Section
  SetRegView 64
  SetOutPath "$INSTDIR"
  File "tosla-arena.ico"
  WriteUninstaller "$INSTDIR\Kaldir.exe"
  ; İlerleme tarayıcıda kayıtlıdır; önce varsayılan tarayıcıya bak.
  StrCpy $T ""
  ReadRegStr $0 HKCU "Software\Microsoft\Windows\Shell\Associations\UrlAssociations\https\UserChoice" "ProgId"
  StrCpy $1 $0 6
  StrCpy $2 $0 5
  ${If} $1 == "MSEdge"
    !insertmacro BUL "msedge.exe"
  ${ElseIf} $2 == "Brave"
    !insertmacro BUL "brave.exe"
  ${EndIf}
  !insertmacro BUL "chrome.exe"
  !insertmacro BUL "msedge.exe"
  Delete "$DESKTOP\${AD}.lnk"
  ${If} $T != ""
    CreateShortcut "$DESKTOP\${AD}.lnk" "$T" "--app=${LINK}" "$INSTDIR\tosla-arena.ico" 0
    CreateShortcut "$SMPROGRAMS\${AD}.lnk" "$T" "--app=${LINK}" "$INSTDIR\tosla-arena.ico" 0
  ${Else}
    CreateShortcut "$DESKTOP\${AD}.lnk" "$WINDIR\explorer.exe" '"${LINK}"' "$INSTDIR\tosla-arena.ico" 0
    CreateShortcut "$SMPROGRAMS\${AD}.lnk" "$WINDIR\explorer.exe" '"${LINK}"' "$INSTDIR\tosla-arena.ico" 0
  ${EndIf}
  WriteRegStr HKCU "${KAL}" "DisplayName" "${AD}"
  WriteRegStr HKCU "${KAL}" "DisplayIcon" "$INSTDIR\tosla-arena.ico"
  WriteRegStr HKCU "${KAL}" "UninstallString" '"$INSTDIR\Kaldir.exe"'
  WriteRegDWORD HKCU "${KAL}" "NoModify" 1
  WriteRegDWORD HKCU "${KAL}" "NoRepair" 1
  ClearErrors
  ${GetParameters} $3
  ${GetOptions} $3 "/ACMA" $4
  ${If} ${Errors}
    MessageBox MB_OK|MB_ICONINFORMATION "Tosla Arena masaüstüne kuruldu.$\r$\n$\r$\nOyun şimdi açılıyor. Bundan sonra masaüstündeki simgeden açabilirsin."
    ExecShell "open" "$DESKTOP\${AD}.lnk"
  ${EndIf}
SectionEnd

Section "Uninstall"
  SetOutPath "$TEMP"
  Delete "$DESKTOP\${AD}.lnk"
  Delete "$SMPROGRAMS\${AD}.lnk"
  Delete "$INSTDIR\tosla-arena.ico"
  Delete "$INSTDIR\Kaldir.exe"
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "${KAL}"
SectionEnd
