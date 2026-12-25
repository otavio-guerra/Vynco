; Ganchos do instalador do Vynco (tauri.conf.json, bundle.windows.nsis.installerHooks).
; O OpenCode que vem na 0.20 e na 0.21.0 deixa um serviço aberto depois que o Vynco fecha. Ele trava o opencode.exe,
; e aí a atualização não consegue trocar o arquivo. Fecha só o da pasta do Vynco: o de outro lugar não é nosso.
!macro VYNCO_FECHAR_OPENCODE
  !insertmacro CheckIfAppIsRunning "$INSTDIR\${MAINBINARYNAME}.exe" "${PRODUCTNAME}"   ; antes, para o app não abrir outro
  !insertmacro RestartManager_StartSession $R0
  ${If} $R0 != ""
    !insertmacro RestartManager_RegisterFile $R0 "$INSTDIR\vynco\ferramentas\opencode\opencode.exe"
    ${If} $0 = 0
      System::Call 'RSTRTMGR::RmShutdown(p R0, i ${RmForceShutdown}, p 0) i .r0'
    ${EndIf}
    !insertmacro RestartManager_EndSession $R0
  ${EndIf}
!macroend

!macro NSIS_HOOK_PREINSTALL
  !insertmacro VYNCO_FECHAR_OPENCODE
!macroend

!macro NSIS_HOOK_PREUNINSTALL
  !insertmacro VYNCO_FECHAR_OPENCODE
!macroend
