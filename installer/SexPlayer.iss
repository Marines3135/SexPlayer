#define AppName "SexPlayer"
#define AppVersion "1.0.0"
#define AppPublisher "SexPlayer"
#define AppExeName "SexPlayer.exe"

[Setup]
AppId={{40C7A09E-1A91-4F50-9B9C-24DDC8321311}
AppName={#AppName}
AppVersion={#AppVersion}
AppPublisher={#AppPublisher}
DefaultDirName={localappdata}\Programs\SexPlayer
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
ArchitecturesAllowed=x64
ArchitecturesInstallIn64BitMode=x64
OutputDir=..
OutputBaseFilename=SexPlayer-Setup-win-x64
SetupIconFile=..\assets\sexplayer-icon.ico
UninstallDisplayIcon={app}\{#AppExeName}
Compression=lzma2
SolidCompression=yes
WizardStyle=modern

[Tasks]
Name: "desktopicon"; Description: "Создать ярлык на рабочем столе"; GroupDescription: "Дополнительные ярлыки:"

[Files]
Source: "..\dist\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs; Excludes: "SexPlayer.exe.WebView2\*"

[Icons]
Name: "{autoprograms}\SexPlayer"; Filename: "{app}\{#AppExeName}"; IconFilename: "{app}\{#AppExeName}"
Name: "{autodesktop}\SexPlayer"; Filename: "{app}\{#AppExeName}"; IconFilename: "{app}\{#AppExeName}"; Tasks: desktopicon

[Run]
Filename: "{app}\{#AppExeName}"; Description: "Запустить SexPlayer"; Flags: nowait postinstall skipifsilent
