Unicode true
!ifndef VERSION
!define VERSION "1.1.0"
!endif
SetCompressor /SOLID lzma
!include "MUI2.nsh"
Name "Telão"
OutFile "dist\Telao-Setup.exe"
InstallDir "$LOCALAPPDATA\Programs\Telao"
InstallDirRegKey HKCU "Software\Telao" "InstallDir"
RequestExecutionLevel user
!define MUI_ICON "telao.ico"
!define MUI_UNICON "telao.ico"
!define MUI_ABORTWARNING
!define MUI_FINISHPAGE_RUN "$INSTDIR\Telao.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Abrir o Telão agora"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "PortugueseBR"
VIProductVersion "${VERSION}.0"
VIAddVersionKey /LANG=${LANG_PORTUGUESEBR} "ProductName" "Telão"
VIAddVersionKey /LANG=${LANG_PORTUGUESEBR} "FileDescription" "Instalador do Telão"
VIAddVersionKey /LANG=${LANG_PORTUGUESEBR} "FileVersion" "${VERSION}"
VIAddVersionKey /LANG=${LANG_PORTUGUESEBR} "LegalCopyright" "© 2026 Bruno Rosset"

Section "Telão"
  nsExec::Exec 'taskkill /IM Telao.exe /F'
  Sleep 400
  SetOutPath "$INSTDIR"
  File /r "dist\win-unpacked\*.*"
  WriteUninstaller "$INSTDIR\Desinstalar Telão.exe"
  ; ícone com nome por versão, para o Windows não reaproveitar o ícone antigo guardado em cache
  Delete "$INSTDIR\telao*.ico"
  File "/oname=$INSTDIR\telao-${VERSION}.ico" "telao.ico"
  Delete "$DESKTOP\Telão.lnk"
  Delete "$SMPROGRAMS\Telão.lnk"
  CreateShortCut "$DESKTOP\Telão.lnk" "$INSTDIR\Telao.exe" "" "$INSTDIR\telao-${VERSION}.ico" 0
  CreateShortCut "$SMPROGRAMS\Telão.lnk" "$INSTDIR\Telao.exe" "" "$INSTDIR\telao-${VERSION}.ico" 0
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
  WriteRegStr HKCU "Software\Telao" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Telao" "DisplayName" "Telão"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Telao" "DisplayIcon" "$INSTDIR\telao-${VERSION}.ico"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Telao" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Telao" "Publisher" "Telão"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Telao" "UninstallString" '"$INSTDIR\Desinstalar Telão.exe"'
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Telao" "NoModify" 1
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Telao" "NoRepair" 1
  ; convites telao://sala/CODIGO abrem o app
  WriteRegStr HKCU "Software\Classes\telao" "" "URL:Telão"
  WriteRegStr HKCU "Software\Classes\telao" "URL Protocol" ""
  WriteRegStr HKCU "Software\Classes\telao\shell\open\command" "" '"$INSTDIR\Telao.exe" "%1"'
  ; atualização automática: reabre o Telão sozinho
  IfSilent 0 +2
  Exec '"$INSTDIR\Telao.exe"'
SectionEnd

Section "Uninstall"
  nsExec::Exec 'taskkill /IM Telao.exe /F'
  Delete "$DESKTOP\Telão.lnk"
  Delete "$SMPROGRAMS\Telão.lnk"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Telao"
  DeleteRegKey HKCU "Software\Classes\telao"
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "app.telao.desktop"
  DeleteRegKey HKCU "Software\Telao"
SectionEnd
