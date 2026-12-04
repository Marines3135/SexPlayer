using System.IO;
using System.Runtime.InteropServices;
using System.Text.Json;
using System.Windows;
using System.Windows.Interop;
using Microsoft.Win32;
using Microsoft.Web.WebView2.Core;

namespace SexPlayer.Desktop;

public partial class MainWindow : Window
{
    private const string VirtualHostName = "sexplayer.local";
    private const string LibraryHostName = "sexplayer-library.local";
    private const int WmNcLButtonDown = 0x00A1;
    private const double CompactWidth = 480;
    private const double CompactHeight = 180;
    private static readonly IntPtr HitCaption = new(2);
    private static readonly string UserDataDirectory = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "SexPlayer");
    private static readonly string LibraryDirectory = Path.Combine(UserDataDirectory, "Library");
    private static readonly string LibraryManifestPath = Path.Combine(UserDataDirectory, "library.json");
    private static readonly JsonSerializerOptions LibraryJsonOptions = new(JsonSerializerDefaults.Web);
    private static readonly HashSet<string> AudioExtensions = new(StringComparer.OrdinalIgnoreCase)
    {
        ".mp3", ".wav", ".m4a", ".aac", ".ogg", ".oga", ".opus", ".flac", ".webm",
        ".aif", ".aiff", ".mid", ".midi", ".wma", ".amr",
    };
    private static readonly object LibraryLock = new();
    private Rect _normalBounds;
    private WindowState _normalWindowState;
    private bool _normalTopmost;
    private bool _isCompactMode;

    [DllImport("user32.dll")]
    private static extern bool ReleaseCapture();

    [DllImport("user32.dll")]
    private static extern IntPtr SendMessage(IntPtr windowHandle, int message, IntPtr wParam, IntPtr lParam);

    public MainWindow()
    {
        InitializeComponent();
        Loaded += MainWindow_Loaded;
        StateChanged += MainWindow_StateChanged;
    }

    private async void MainWindow_Loaded(object sender, RoutedEventArgs args)
    {
        try
        {
            var contentDirectory = Path.Combine(AppContext.BaseDirectory, "wwwroot");
            if (!Directory.Exists(contentDirectory))
            {
                throw new DirectoryNotFoundException($"Не найдена папка интерфейса: {contentDirectory}");
            }

            Directory.CreateDirectory(LibraryDirectory);
            await PlayerWebView.EnsureCoreWebView2Async();
            var core = PlayerWebView.CoreWebView2;
            core.SetVirtualHostNameToFolderMapping(
                VirtualHostName,
                contentDirectory,
                CoreWebView2HostResourceAccessKind.Allow);
            core.SetVirtualHostNameToFolderMapping(
                LibraryHostName,
                LibraryDirectory,
                CoreWebView2HostResourceAccessKind.Allow);
            core.Settings.AreDefaultContextMenusEnabled = false;
            core.Settings.IsStatusBarEnabled = false;
            core.NavigationStarting += CoreWebView2_NavigationStarting;
            core.NavigationCompleted += CoreWebView2_NavigationCompleted;
            core.WebMessageReceived += CoreWebView2_WebMessageReceived;
            core.Navigate($"https://{VirtualHostName}/index.html");
        }
        catch (WebView2RuntimeNotFoundException error)
        {
            ShowStartupError($"Для запуска SexPlayer установите Microsoft Edge WebView2 Runtime.\n\n{error.Message}");
        }
        catch (DirectoryNotFoundException error)
        {
            ShowStartupError(error.Message);
        }
        catch (IOException error)
        {
            ShowStartupError($"Не удалось открыть файлы интерфейса.\n\n{error.Message}");
        }
        catch (COMException error)
        {
            ShowStartupError($"Не удалось запустить встроенный веб-компонент.\n\n{error.Message}");
        }
    }

    private void CoreWebView2_NavigationStarting(object? sender, CoreWebView2NavigationStartingEventArgs args)
    {
        args.Cancel = !Uri.TryCreate(args.Uri, UriKind.Absolute, out var uri) ||
            !string.Equals(uri.Host, VirtualHostName, StringComparison.OrdinalIgnoreCase);
    }

    private void CoreWebView2_NavigationCompleted(object? sender, CoreWebView2NavigationCompletedEventArgs args)
    {
        if (!args.IsSuccess)
        {
            ShowStartupError($"Не удалось загрузить интерфейс SexPlayer: {args.WebErrorStatus}.");
            return;
        }
        NotifyWindowStateChanged();
    }

    private async void CoreWebView2_WebMessageReceived(object? sender, CoreWebView2WebMessageReceivedEventArgs args)
    {
        var command = args.TryGetWebMessageAsString();
        if (command.StartsWith("{", StringComparison.Ordinal))
        {
            await HandleLibraryRequestAsync(command);
            return;
        }

        switch (command)
        {
            case "window:drag":
                ReleaseCapture();
                SendMessage(new WindowInteropHelper(this).Handle, WmNcLButtonDown, HitCaption, IntPtr.Zero);
                break;
            case "window:minimize":
                WindowState = WindowState.Minimized;
                break;
            case "window:maximize":
                WindowState = WindowState == WindowState.Maximized ? WindowState.Normal : WindowState.Maximized;
                NotifyWindowStateChanged();
                break;
            case "window:compact":
                ToggleCompactMode();
                break;
            case "window:close":
                Close();
                break;
        }
    }

    private async Task HandleLibraryRequestAsync(string json)
    {
        LibraryRequest? request;
        try
        {
            request = JsonSerializer.Deserialize<LibraryRequest>(json, LibraryJsonOptions);
        }
        catch (JsonException error)
        {
            ShowLibraryError("", "unknown", error);
            return;
        }

        if (request is null || request.Type != "library-request" ||
            string.IsNullOrWhiteSpace(request.RequestId) || string.IsNullOrWhiteSpace(request.Command))
        {
            return;
        }

        try
        {
            switch (request.Command)
            {
                case "list":
                {
                    var result = await Task.Run(GetLibrarySnapshot);
                    PostLibraryResponse(request.RequestId, request.Command, true, result);
                    break;
                }
                case "import":
                {
                    var selection = SelectLibraryFiles(request.Mode);
                    if (selection is null)
                    {
                        PostLibraryResponse(request.RequestId, request.Command, true, cancelled: true);
                        return;
                    }

                    var result = await Task.Run(() => ImportLibraryFiles(selection));
                    PostLibraryResponse(request.RequestId, request.Command, true, result);
                    break;
                }
                default:
                    PostLibraryResponse(request.RequestId, request.Command, false, error: "Неизвестная команда медиатеки.");
                    break;
            }
        }
        catch (Exception error) when (error is IOException or UnauthorizedAccessException or JsonException or
                                      ArgumentException or COMException or InvalidDataException)
        {
            ShowLibraryError(request.RequestId, request.Command, error);
        }
    }

    private static IReadOnlyList<LibrarySelection>? SelectLibraryFiles(string? mode)
    {
        if (mode == "files")
        {
            var dialog = new OpenFileDialog
            {
                Title = "Добавить музыку в медиатеку SexPlayer",
                Filter = "Аудиофайлы|*.mp3;*.wav;*.m4a;*.aac;*.ogg;*.oga;*.opus;*.flac;*.webm;*.aif;*.aiff;*.mid;*.midi;*.wma;*.amr|Все файлы|*.*",
                Multiselect = true,
                CheckFileExists = true,
            };
            if (dialog.ShowDialog() != true) return null;
            return dialog.FileNames.Select(path => new LibrarySelection(path, "")).ToArray();
        }

        if (mode == "folder")
        {
            var dialog = new OpenFolderDialog
            {
                Title = "Добавить папку в медиатеку SexPlayer",
                FolderName = Environment.GetFolderPath(Environment.SpecialFolder.MyMusic),
            };
            if (dialog.ShowDialog() != true) return null;
            return [new LibrarySelection(dialog.FolderName, "", IsDirectory: true)];
        }

        throw new ArgumentException("Неизвестный способ выбора аудиофайлов.");
    }

    private static LibrarySnapshot GetLibrarySnapshot()
    {
        lock (LibraryLock)
        {
            var tracks = ReadLibraryManifest();
            var availableTracks = tracks
                .Where(track => File.Exists(Path.Combine(LibraryDirectory, track.FileName)))
                .ToArray();
            return new LibrarySnapshot(
                availableTracks.Select(ToLibraryTrackResponse).ToArray(),
                tracks.Count - availableTracks.Length);
        }
    }

    private static LibraryImportResult ImportLibraryFiles(IReadOnlyList<LibrarySelection> selection)
    {
        lock (LibraryLock)
        {
            var existingTracks = ReadLibraryManifest();
            var knownKeys = new HashSet<string>(
                existingTracks.Where(track => File.Exists(Path.Combine(LibraryDirectory, track.FileName)))
                    .Select(track => track.Key),
                StringComparer.Ordinal);
            var importedTracks = new List<StoredLibraryTrack>();
            var copiedFiles = new List<string>();
            var duplicateCount = 0;
            var unsupportedCount = 0;

            try
            {
                foreach (var selectedItem in selection)
                {
                    var files = selectedItem.IsDirectory
                        ? Directory.EnumerateFiles(selectedItem.Path, "*", SearchOption.AllDirectories)
                            .Select(path => new LibrarySelection(
                                path,
                                Path.GetFileName(Path.GetDirectoryName(path) ?? selectedItem.Path)))
                        : [selectedItem];

                    foreach (var item in files)
                    {
                        var extension = Path.GetExtension(item.Path);
                        if (!AudioExtensions.Contains(extension))
                        {
                            unsupportedCount++;
                            continue;
                        }

                        var source = new FileInfo(item.Path);
                        if (!source.Exists) throw new FileNotFoundException("Аудиофайл не найден.", item.Path);

                        var lastModified = new DateTimeOffset(source.LastWriteTimeUtc).ToUnixTimeMilliseconds();
                        var key = CreateLibraryKey(source.Name, source.Length, lastModified);
                        if (!knownKeys.Add(key))
                        {
                            duplicateCount++;
                            continue;
                        }

                        var fileName = $"{Guid.NewGuid():N}{extension.ToLowerInvariant()}";
                        var destination = Path.Combine(LibraryDirectory, fileName);
                        copiedFiles.Add(destination);
                        File.Copy(item.Path, destination, overwrite: false);
                        importedTracks.Add(new StoredLibraryTrack(
                            key,
                            source.Name,
                            source.Length,
                            lastModified,
                            item.Album,
                            fileName));
                    }
                }

                if (importedTracks.Count > 0)
                {
                    var importedKeys = new HashSet<string>(importedTracks.Select(track => track.Key), StringComparer.Ordinal);
                    var updatedTracks = existingTracks
                        .Where(track => !importedKeys.Contains(track.Key))
                        .Concat(importedTracks)
                        .ToArray();
                    SaveLibraryManifest(updatedTracks);
                }
            }
            catch
            {
                foreach (var path in copiedFiles)
                {
                    if (File.Exists(path)) File.Delete(path);
                }
                throw;
            }

            return new LibraryImportResult(
                importedTracks.Select(ToLibraryTrackResponse).ToArray(),
                duplicateCount,
                unsupportedCount);
        }
    }

    private static List<StoredLibraryTrack> ReadLibraryManifest()
    {
        if (!File.Exists(LibraryManifestPath)) return [];

        var tracks = JsonSerializer.Deserialize<List<StoredLibraryTrack>>(
            File.ReadAllText(LibraryManifestPath),
            LibraryJsonOptions);
        if (tracks is null || tracks.Any(track =>
                track is null || string.IsNullOrWhiteSpace(track.Key) ||
                string.IsNullOrWhiteSpace(track.Name) || string.IsNullOrWhiteSpace(track.FileName) ||
                !string.Equals(Path.GetFileName(track.FileName), track.FileName, StringComparison.Ordinal)))
        {
            throw new InvalidDataException("Файл медиатеки повреждён или содержит недопустимые данные.");
        }

        return tracks;
    }

    private static void SaveLibraryManifest(IReadOnlyCollection<StoredLibraryTrack> tracks)
    {
        Directory.CreateDirectory(UserDataDirectory);
        var temporaryPath = $"{LibraryManifestPath}.{Guid.NewGuid():N}.tmp";
        try
        {
            using (var stream = new FileStream(temporaryPath, FileMode.CreateNew, FileAccess.Write, FileShare.None))
            {
                JsonSerializer.Serialize(stream, tracks, LibraryJsonOptions);
                stream.Flush(flushToDisk: true);
            }
            File.Move(temporaryPath, LibraryManifestPath, overwrite: true);
        }
        finally
        {
            if (File.Exists(temporaryPath)) File.Delete(temporaryPath);
        }
    }

    private static string CreateLibraryKey(string name, long size, long lastModified) =>
        $"{name}\0{size}\0{lastModified}";

    private static LibraryTrackResponse ToLibraryTrackResponse(StoredLibraryTrack track) =>
        new(
            track.Key,
            track.Name,
            track.Size,
            track.LastModified,
            track.Album,
            $"https://{LibraryHostName}/{Uri.EscapeDataString(track.FileName)}");

    private void ShowLibraryError(string requestId, string command, Exception error) =>
        PostLibraryResponse(requestId, command, false, error: error.Message);

    private void PostLibraryResponse(
        string requestId,
        string command,
        bool success,
        object? payload = null,
        string? error = null,
        bool cancelled = false)
    {
        var core = PlayerWebView.CoreWebView2;
        if (core is null) return;
        var response = new
        {
            type = "library-response",
            requestId,
            command,
            success,
            payload,
            error,
            cancelled,
        };
        core.PostWebMessageAsJson(JsonSerializer.Serialize(response, LibraryJsonOptions));
    }

    private sealed record LibraryRequest(string Type, string RequestId, string Command, string? Mode);
    private sealed record LibrarySelection(string Path, string Album, bool IsDirectory = false);
    private sealed record StoredLibraryTrack(string Key, string Name, long Size, long LastModified, string Album, string FileName);
    private sealed record LibraryTrackResponse(string Key, string Name, long Size, long LastModified, string Album, string Url);
    private sealed record LibrarySnapshot(LibraryTrackResponse[] Tracks, int MissingCount);
    private sealed record LibraryImportResult(LibraryTrackResponse[] Tracks, int DuplicateCount, int UnsupportedCount);

    private void MainWindow_StateChanged(object? sender, EventArgs args) => NotifyWindowStateChanged();

    private void ToggleCompactMode()
    {
        if (_isCompactMode)
        {
            WindowState = WindowState.Normal;
            Topmost = _normalTopmost;
            MinWidth = 1100;
            MinHeight = 760;
            Width = Math.Max(MinWidth, _normalBounds.Width);
            Height = Math.Max(MinHeight, _normalBounds.Height);
            Left = _normalBounds.Left;
            Top = _normalBounds.Top;
            _isCompactMode = false;
            WindowState = _normalWindowState;
        }
        else
        {
            _normalWindowState = WindowState;
            _normalBounds = WindowState == WindowState.Maximized
                ? RestoreBounds
                : new Rect(Left, Top, ActualWidth, ActualHeight);
            _normalTopmost = Topmost;

            WindowState = WindowState.Normal;
            MinWidth = CompactWidth;
            MinHeight = CompactHeight;
            Width = CompactWidth;
            Height = CompactHeight;
            Left = _normalBounds.Left + (_normalBounds.Width - CompactWidth) / 2;
            Top = _normalBounds.Top + (_normalBounds.Height - CompactHeight) / 2;
            Topmost = true;
            _isCompactMode = true;
        }

        NotifyCompactModeChanged();
    }

    private void NotifyCompactModeChanged()
    {
        if (PlayerWebView.CoreWebView2 is null) return;
        var state = _isCompactMode ? "window:compact:on" : "window:compact:off";
        PlayerWebView.CoreWebView2.PostWebMessageAsString(state);
    }

    private void NotifyWindowStateChanged()
    {
        if (PlayerWebView.CoreWebView2 is null) return;
        var state = WindowState == WindowState.Maximized ? "window:maximized" : "window:normal";
        PlayerWebView.CoreWebView2.PostWebMessageAsString(state);
    }

    private void ShowStartupError(string message)
    {
        MessageBox.Show(this, message, "SexPlayer", MessageBoxButton.OK, MessageBoxImage.Error);
        Close();
    }
}
