const audio = document.querySelector("#audio");
audio.crossOrigin = "anonymous";
const webviewBridge = window.chrome?.webview;
const pendingLibraryRequests = new Map();
const SHOW_TRACK_COVER_ART = false;
const filePicker = document.querySelector("#file-picker");
const folderPicker = document.querySelector("#folder-picker");
const playButton = document.querySelector("#play");
const volumeControl = document.querySelector("#volume");
const seek = document.querySelector("#seek");
const currentTime = document.querySelector("#current-time");
const duration = document.querySelector("#duration");
const playlistElement = document.querySelector("#playlist-list");
const libraryViewContent = document.querySelector("#library-view-content");
const libraryHeading = document.querySelector("#library-heading");
const libraryDescription = document.querySelector("#library-description");
const userPlaylistsElement = document.querySelector("#user-playlists");
const playlistDialog = document.querySelector("#playlist-dialog");
const playlistForm = document.querySelector("#playlist-form");
const playlistNameInput = document.querySelector("#playlist-name");
const playlistFormError = document.querySelector("#playlist-form-error");
const playlistAddModeButton = document.querySelector("#playlist-add-mode");
const openFolderButton = document.querySelector("[data-open-folder]");
const backToAlbumsButton = document.querySelector("#back-to-albums");
const trackTitle = document.querySelector("#track-title");
const trackSubtitle = document.querySelector("#track-subtitle");
const miniTrackTitle = document.querySelector("#mini-track-title");
const miniTrackSubtitle = document.querySelector("#mini-track-subtitle");
const miniArtwork = document.querySelector("#mini-artwork");
const miniCoverArt = document.querySelector("#mini-cover-art");
const status = document.querySelector("#status");
const artwork = document.querySelector("#artwork");
const coverArt = document.querySelector("#cover-art");
const themeButtons = [...document.querySelectorAll("[data-theme-choice]")];
const themeResetDialog = document.querySelector("#theme-reset-dialog");
const themeResetMessage = document.querySelector("#theme-reset-message");
const confirmThemeResetButton = document.querySelector("#confirm-theme-reset");
const cancelThemeResetButton = document.querySelector("#cancel-theme-reset");
const customBackgroundElement = document.querySelector("#custom-background");
const backgroundFileInput = document.querySelector("#background-file");
const backgroundName = document.querySelector("#background-name");
const chooseBackgroundButton = document.querySelector("#choose-background");
const clearBackgroundButton = document.querySelector("#clear-background");
const themeControls = {
  primary: document.querySelector("#theme-primary"),
  secondary: document.querySelector("#theme-secondary"),
  background: document.querySelector("#theme-background"),
  surface: document.querySelector("#theme-surface"),
  sidebar: document.querySelector("#theme-sidebar"),
  player: document.querySelector("#theme-player"),
  text: document.querySelector("#theme-text"),
  muted: document.querySelector("#theme-muted"),
  border: document.querySelector("#theme-border"),
  alert: document.querySelector("#theme-alert"),
  artworkStart: document.querySelector("#theme-artwork-start"),
  artworkEnd: document.querySelector("#theme-artwork-end"),
  iconColor: document.querySelector("#theme-icon-color"),
  dockControl: document.querySelector("#theme-dock-control"),
  transparency: document.querySelector("#theme-opacity"),
  transparencyValue: document.querySelector("#theme-opacity-value"),
  backgroundOpacity: document.querySelector("#background-opacity"),
  backgroundOpacityValue: document.querySelector("#background-opacity-value"),
};
const eqBandsElement = document.querySelector("#eq-bands");
const preset = document.querySelector("#preset");
const eqQ = document.querySelector("#eq-q");
const eqGraph = document.querySelector("#eq-graph");
const eqPointsElement = document.querySelector("#eq-points");
const eqCurve = document.querySelector("#eq-curve");
const eqCurveFill = document.querySelector("#eq-curve-fill");
const eqActive = document.querySelector("#eq-active");
const preampDial = document.querySelector(".preamp-dial");
const waveformBars = [...document.querySelectorAll(".mini-waveform i")];
const audioControls = {
  preamp: document.querySelector("#preamp"),
  highpass: document.querySelector("#highpass"),
  lowpass: document.querySelector("#lowpass"),
  balance: document.querySelector("#balance"),
  stereoWidth: document.querySelector("#stereo-width"),
  limiter: document.querySelector("#limiter"),
};

const defaultFrequencies = [31, 62, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
const eqBandElements = [];
const presets = {
  flat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  bass: [5, 6, 5, 3, 1, 0, 0, 0, -1, -1],
  vocal: [-3, -2, 0, 2, 4, 4, 3, 1, 0, -1],
  treble: [-2, -1, 0, 0, 0, 1, 2, 3, 4, 5],
  rock: [4, 3, 1, -1, -2, 1, 3, 4, 4, 3],
  jazz: [3, 2, 1, 2, -1, -1, 0, 1, 2, 3],
  electronic: [4, 3, 1, 0, -2, 2, 1, 2, 4, 5],
};
const audioMimeTypes = {
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".m4a": "audio/mp4",
  ".mp4": "audio/mp4",
  ".aac": "audio/aac",
  ".ogg": "audio/ogg",
  ".oga": "audio/ogg",
  ".opus": "audio/ogg",
  ".flac": "audio/flac",
  ".webm": "audio/webm",
  ".aif": "audio/aiff",
  ".aiff": "audio/aiff",
  ".mid": "audio/midi",
  ".midi": "audio/midi",
  ".wma": "audio/x-ms-wma",
  ".amr": "audio/amr",
};
const audioStorageKey = "sexplayer-audio-settings";
const favoritesStorageKey = "sexplayer-favorites";
const playlistsStorageKey = "sexplayer-playlists";
const themeStorageKey = "sexplayer-theme";
const themeCustomizationStorageKey = "sexplayer-theme-customizations";
const backgroundDatabaseName = "sexplayer-custom-backgrounds";
const backgroundStoreName = "backgrounds";
const availableThemes = new Set(["chrome"]);
let customBackgroundUrl = null;
let customBackgroundRequestId = 0;
const themeColorKeys = [
  "primary", "secondary", "background", "surface", "sidebar", "player",
  "text", "muted", "border", "alert", "artworkStart", "artworkEnd", "iconColor", "dockControl",
];
const themeColorProperties = {
  primary: "--pink",
  secondary: "--cyan",
  background: "--theme-background",
  surface: "--theme-surface",
  sidebar: "--theme-sidebar",
  player: "--theme-player",
  text: "--theme-text",
  muted: "--theme-muted-text",
  border: "--theme-border",
  alert: "--theme-alert",
  artworkStart: "--theme-artwork-start",
  artworkEnd: "--theme-artwork-end",
  iconColor: "--theme-icon-color",
  dockControl: "--theme-dock-control",
};
const themeDefaults = {
  chrome: {
    primary: "#e5eaee",
    secondary: "#9ba6ad",
    background: "#151a1e",
    surface: "#343c42",
    sidebar: "#242b30",
    player: "#2b3238",
    text: "#f1f3f5",
    muted: "#b2bcc2",
    border: "#c5cdd2",
    alert: "#e39c9c",
    artworkStart: "#f0f3f5",
    artworkEnd: "#59656d",
    iconColor: "#d4dce1",
    dockControl: "#e1e6e9",
    transparency: 8,
    backgroundOpacity: 100,
  },
};

let tracks = [];
let currentIndex = -1;
let libraryReady = false;
let libraryRequestSequence = 0;
let favoriteTrackKeys = new Set();
let themeCustomizations = {};
let pendingThemeReset = null;
let currentView = "overview";
let albumFilter = null;
let userPlaylists = [];
let selectedPlaylistId = null;
let playlistAddMode = false;
let playbackTrackKeys = null;
let artworkRequest = 0;
let audioContext;
let audioAnalyser;
let waveformFrame = 0;
let waveformFrequencyData;
let waveformLevels = [];
let bassEnvelope = 0;
let waveformBeat = 0;
let lastWaveformBeatAt = 0;
let draggedBandIndex = -1;
let preampDrag = null;
let eqFilters = [];
const eqPointElements = [];
let source;
let preampNode;
let highpassNode;
let lowpassNode;
let stereoPanner;
let stereoSplitter;
let stereoMerger;
let stereoGains = [];
let limiterNode;

function createEqualizerBands() {
  defaultFrequencies.forEach((frequency, index) => {
    const band = document.createElement("div");
    band.className = "eq-band";

    const value = document.createElement("output");
    value.className = "eq-value";
    value.textContent = "0 дБ";

    const gain = document.createElement("input");
    gain.className = "eq-slider";
    gain.type = "range";
    gain.min = "-12";
    gain.max = "12";
    gain.step = "0.5";
    gain.value = "0";
    gain.setAttribute("aria-label", `Усиление полосы ${frequency} герц`);

    const frequencyLabel = document.createElement("label");
    frequencyLabel.className = "eq-frequency-label";
    const frequencyInput = document.createElement("input");
    frequencyInput.className = "eq-frequency";
    frequencyInput.type = "number";
    frequencyInput.min = "20";
    frequencyInput.max = "20000";
    frequencyInput.step = "1";
    frequencyInput.value = String(frequency);
    frequencyInput.setAttribute("aria-label", `Центральная частота полосы ${index + 1} в герцах`);
    const unit = document.createElement("span");
    unit.textContent = "Гц";
    frequencyLabel.append(frequencyInput, unit);
    band.append(value, gain, frequencyLabel);
    eqBandsElement.append(band);
    eqBandElements.push({ element: band, gain, value, frequency: frequencyInput });
  });
}

function getGraphPoint(band) {
  const frequency = Number(band.frequency.value);
  const gain = Number(band.gain.value);
  const x = 58 + (Math.log10(frequency / 20) / Math.log10(20000 / 20)) * 684;
  const y = 28 + ((12 - gain) / 24) * 224;
  return { x, y, frequency, gain };
}

function drawEqualizerCurve() {
  if (!eqGraph || eqBandElements.length === 0) return;

  const points = eqBandElements
    .map((band, index) => ({ ...getGraphPoint(band), index }))
    .sort((first, second) => first.x - second.x);
  let path = `M ${points[0].x} ${points[0].y}`;

  for (let index = 0; index < points.length - 1; index += 1) {
    const current = points[index];
    const next = points[index + 1];
    const midpointX = (current.x + next.x) / 2;
    const midpointY = (current.y + next.y) / 2;
    path += ` Q ${current.x} ${current.y} ${midpointX} ${midpointY}`;
  }
  const last = points[points.length - 1];
  path += ` Q ${last.x} ${last.y} ${last.x} ${last.y}`;
  eqCurve.setAttribute("d", path);
  eqCurveFill.setAttribute("d", `${path} L ${last.x} 140 L ${points[0].x} 140 Z`);

  points.forEach((point) => {
    const circle = eqPointElements[point.index];
    circle.setAttribute("cx", String(point.x));
    circle.setAttribute("cy", String(point.y));
    circle.setAttribute("aria-valuenow", String(point.gain));
    circle.setAttribute("aria-valuetext", `${formatFrequency(point.frequency)}, ${point.gain > 0 ? "+" : ""}${point.gain} дБ`);
    circle.querySelector("title").textContent = `${formatFrequency(point.frequency)} · ${point.gain > 0 ? "+" : ""}${point.gain} дБ`;
  });
}

function setBandFromGraph(index, frequency, gain) {
  const band = eqBandElements[index];
  const previousFrequency = index > 0 ? Number(eqBandElements[index - 1].frequency.value) : 20;
  const nextFrequency = index < eqBandElements.length - 1 ? Number(eqBandElements[index + 1].frequency.value) : 20000;
  const minFrequency = index === 0 ? 20 : Math.min(20000, previousFrequency * 1.01);
  const maxFrequency = index === eqBandElements.length - 1 ? 20000 : Math.max(20, nextFrequency * 0.99);
  band.frequency.value = String(Math.round(Math.min(maxFrequency, Math.max(minFrequency, frequency))));
  band.gain.value = String(Math.round(Math.min(12, Math.max(-12, gain)) * 2) / 2);
  updateEqualizerBand(index);
  preset.value = "custom";
  saveAudioSettings();
}

function createEqualizerGraph() {
  eqBandElements.forEach((_, index) => {
    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circle.classList.add("eq-point");
    circle.setAttribute("r", "7");
    circle.setAttribute("tabindex", "0");
    circle.setAttribute("role", "slider");
    circle.setAttribute("aria-label", `Полоса эквалайзера ${index + 1}`);
    circle.setAttribute("aria-valuemin", "-12");
    circle.setAttribute("aria-valuemax", "12");
    const title = document.createElementNS("http://www.w3.org/2000/svg", "title");
    circle.append(title);
    circle.addEventListener("pointerdown", (event) => {
      draggedBandIndex = index;
      eqGraph.setPointerCapture(event.pointerId);
      circle.focus();
      event.preventDefault();
    });
    circle.addEventListener("keydown", (event) => {
      if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      const band = eqBandElements[index];
      let frequency = Number(band.frequency.value);
      let gain = Number(band.gain.value);
      if (event.key === "ArrowUp") gain += 0.5;
      if (event.key === "ArrowDown") gain -= 0.5;
      if (event.key === "ArrowRight") frequency *= 1.08;
      if (event.key === "ArrowLeft") frequency /= 1.08;
      setBandFromGraph(index, frequency, gain);
    });
    eqPointsElement.append(circle);
    eqPointElements.push(circle);
  });

  eqGraph.addEventListener("pointermove", (event) => {
    if (draggedBandIndex < 0) return;
    const bounds = eqGraph.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width) * 760;
    const y = ((event.clientY - bounds.top) / bounds.height) * 330;
    const graphX = Math.min(742, Math.max(58, x));
    const graphY = Math.min(252, Math.max(28, y));
    const frequency = 20 * (20000 / 20) ** ((graphX - 58) / 684);
    const gain = 12 - ((graphY - 28) / 224) * 24;
    setBandFromGraph(draggedBandIndex, frequency, gain);
  });
  eqGraph.addEventListener("pointerup", () => { draggedBandIndex = -1; });
  eqGraph.addEventListener("pointercancel", () => { draggedBandIndex = -1; });
  drawEqualizerCurve();
}

createEqualizerBands();
createEqualizerGraph();

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainingSeconds}`;
}

function formatSize(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} КБ`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`;
}

function formatTrackCount(count) {
  const lastTwoDigits = count % 100;
  const lastDigit = count % 10;
  const word = lastTwoDigits >= 11 && lastTwoDigits <= 14
    ? "треков"
    : lastDigit === 1
      ? "трек"
      : lastDigit >= 2 && lastDigit <= 4 ? "трека" : "треков";
  return `${count} ${word}`;
}

function getAudioExtension(fileName) {
  const extension = fileName.match(/\.[^.]+$/)?.[0];
  return extension ? extension.toLowerCase() : "";
}

function isAudioFile(file) {
  return file.type.startsWith("audio/") || Object.prototype.hasOwnProperty.call(audioMimeTypes, getAudioExtension(file.name));
}

function getPlayableFile(file) {
  const inferredType = audioMimeTypes[getAudioExtension(file.name)];
  if ((!file.type || file.type === "application/octet-stream") && inferredType) {
    return new Blob([file], { type: inferredType });
  }
  return file;
}

function getImageMime(bytes, declaredType = "") {
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length >= 6 && (readAscii(bytes, 0, 3) === "GIF")) return "image/gif";
  if (bytes.length >= 12 && readAscii(bytes, 0, 4) === "RIFF" && readAscii(bytes, 8, 4) === "WEBP") return "image/webp";
  if (bytes.length >= 12 && readAscii(bytes, 4, 4) === "ftyp" && /^(avif|avis)$/.test(readAscii(bytes, 8, 4))) return "image/avif";
  if (bytes.length >= 2 && bytes[0] === 0x42 && bytes[1] === 0x4d) return "image/bmp";
  return declaredType.startsWith("image/") ? declaredType : "";
}

function readAscii(bytes, offset, length) {
  let text = "";
  for (let index = offset; index < offset + length && index < bytes.length; index += 1) {
    text += String.fromCharCode(bytes[index]);
  }
  return text;
}

function readUint32(bytes, offset) {
  return ((bytes[offset] * 0x1000000) + (bytes[offset + 1] << 16) + (bytes[offset + 2] << 8) + bytes[offset + 3]) >>> 0;
}

function readSyncSafeUint32(bytes, offset) {
  return (bytes[offset] << 21) | (bytes[offset + 1] << 14) | (bytes[offset + 2] << 7) | bytes[offset + 3];
}

function readBigEndianUint24(bytes, offset) {
  return (bytes[offset] << 16) | (bytes[offset + 1] << 8) | bytes[offset + 2];
}

function findNull(bytes, start, end) {
  for (let index = start; index < end; index += 1) {
    if (bytes[index] === 0) return index;
  }
  return -1;
}

function skipEncodedDescription(bytes, start, end, encoding) {
  if (encoding === 1 || encoding === 2) {
    for (let index = start; index + 1 < end; index += 1) {
      if (bytes[index] === 0 && bytes[index + 1] === 0) return index + 2;
    }
    return -1;
  }
  const endOfText = findNull(bytes, start, end);
  return endOfText < 0 ? -1 : endOfText + 1;
}

function extractApicFrame(bytes, version) {
  if (bytes.length < 5) return null;
  const encoding = bytes[0];
  let mime;
  let position;

  if (version === 2) {
    const format = readAscii(bytes, 1, 3).toLowerCase();
    mime = format === "png" ? "image/png" : format === "jpg" ? "image/jpeg" : "";
    position = 4;
  } else {
    const mimeEnd = findNull(bytes, 1, bytes.length);
    if (mimeEnd < 0) return null;
    mime = readAscii(bytes, 1, mimeEnd - 1).toLowerCase();
    position = mimeEnd + 1;
  }

  if (!mime.startsWith("image/")) return null;
  position += 1;
  position = skipEncodedDescription(bytes, position, bytes.length, encoding);
  if (position < 0 || position >= bytes.length) return null;

  const image = bytes.subarray(position);
  const actualMime = getImageMime(image, mime);
  return actualMime ? new Blob([image], { type: actualMime }) : null;
}

function extractId3Cover(bytes) {
  if (bytes.length < 10 || readAscii(bytes, 0, 3) !== "ID3") return null;
  const version = bytes[3];
  if (version < 2 || version > 4) return null;

  const tagSize = readSyncSafeUint32(bytes, 6);
  const tagEnd = Math.min(bytes.length, 10 + tagSize);
  if (tagEnd <= 10) return null;

  let position = 10;
  if ((bytes[5] & 0x40) !== 0) {
    if (version === 3 && position + 4 <= tagEnd) position += 4 + readUint32(bytes, position);
    else if (version === 4 && position + 4 <= tagEnd) position += readSyncSafeUint32(bytes, position);
  }

  let firstImage = null;
  let frontCover = null;
  while (position < tagEnd) {
    const headerLength = version === 2 ? 6 : 10;
    if (position + headerLength > tagEnd) break;

    const frameIdLength = version === 2 ? 3 : 4;
    const frameId = readAscii(bytes, position, frameIdLength);
    if (!/^[A-Z0-9]+$/.test(frameId)) break;

    const frameSize = version === 2
      ? readBigEndianUint24(bytes, position + 3)
      : version === 4
        ? readSyncSafeUint32(bytes, position + 4)
        : readUint32(bytes, position + 4);
    const frameStart = position + headerLength;
    const frameEnd = frameStart + frameSize;
    if (frameSize <= 0 || frameEnd > tagEnd) break;

    const pictureFrame = version === 2 ? "PIC" : "APIC";
    if (frameId === pictureFrame) {
      const picture = extractApicFrame(bytes.subarray(frameStart, frameEnd), version);
      if (picture) {
        const pictureTypeOffset = version === 2
          ? frameStart + 4
          : (() => {
            const mimeEnd = findNull(bytes, frameStart + 1, frameEnd);
            return mimeEnd < 0 ? frameEnd : mimeEnd + 1;
          })();
        const pictureType = bytes[pictureTypeOffset];
        if (pictureType === 3) {
          frontCover = picture;
          break;
        }
        if (!firstImage) firstImage = picture;
      }
    }
    position = frameEnd;
  }
  return frontCover ?? firstImage;
}

function extractFlacPictureBlock(bytes) {
  let cursor = 4;
  if (cursor + 4 > bytes.length) return null;
  const mimeLength = readUint32(bytes, cursor);
  cursor += 4 + mimeLength;
  if (cursor + 4 > bytes.length) return null;
  const descriptionLength = readUint32(bytes, cursor);
  cursor += 4 + descriptionLength + 16;
  if (cursor + 4 > bytes.length) return null;
  const imageLength = readUint32(bytes, cursor);
  cursor += 4;
  if (imageLength <= 0 || cursor + imageLength > bytes.length) return null;
  const image = bytes.subarray(cursor, cursor + imageLength);
  const mime = getImageMime(image, readAscii(bytes, 8, mimeLength));
  return mime ? new Blob([image], { type: mime }) : null;
}

async function extractFlacCoverFromFile(file) {
  let position = 4;
  while (position + 4 <= file.size) {
    const header = new Uint8Array(await file.slice(position, position + 4).arrayBuffer());
    const headerByte = header[0];
    const blockSize = readBigEndianUint24(header, 1);
    const blockStart = position + 4;
    const blockEnd = blockStart + blockSize;
    if (blockEnd > file.size) return null;

    if ((headerByte & 0x7f) === 6) {
      if (blockSize > 32 * 1024 * 1024) return null;
      const picture = new Uint8Array(await file.slice(blockStart, blockEnd).arrayBuffer());
      return extractFlacPictureBlock(picture);
    }

    position = blockEnd;
    if ((headerByte & 0x80) !== 0) break;
  }
  return null;
}

function extractMp4Cover(bytes) {
  for (let index = 4; index + 8 < bytes.length; index += 1) {
    if (readAscii(bytes, index, 4) !== "data") continue;
    const boxStart = index - 4;
    const boxSize = readUint32(bytes, boxStart);
    if (boxSize < 17 || boxStart + boxSize > bytes.length) continue;

    const itemListStart = Math.max(0, boxStart - 128);
    const containsCoverAtom = readAscii(bytes, itemListStart, boxStart - itemListStart).includes("covr");
    if (!containsCoverAtom) continue;

    const imageStart = boxStart + 16;
    const image = bytes.subarray(imageStart, boxStart + boxSize);
    const imageType = readUint32(bytes, boxStart + 8);
    const declaredType = imageType === 13 ? "image/jpeg" : imageType === 14 ? "image/png" : "";
    const mime = getImageMime(image, declaredType);
    if (mime) return new Blob([image], { type: mime });
  }
  return null;
}

async function extractMp4CoverFromFile(file) {
  let position = 0;
  const maxMetadataSize = 32 * 1024 * 1024;
  while (position + 8 <= file.size) {
    const header = new Uint8Array(await file.slice(position, position + 8).arrayBuffer());
    let boxSize = readUint32(header, 0);
    const boxType = readAscii(header, 4, 4);
    let headerSize = 8;

    if (boxSize === 1) {
      const extendedSize = new Uint8Array(await file.slice(position + 8, position + 16).arrayBuffer());
      if (extendedSize.length < 8 || extendedSize[0] !== 0 || extendedSize[1] !== 0 || extendedSize[2] !== 0 || extendedSize[3] !== 0) return null;
      boxSize = readUint32(extendedSize, 4);
      headerSize = 16;
    } else if (boxSize === 0) {
      boxSize = file.size - position;
    }

    if (boxSize < headerSize || position + boxSize > file.size) return null;
    if (boxType === "moov") {
      if (boxSize > maxMetadataSize) return null;
      const metadata = new Uint8Array(await file.slice(position, position + boxSize).arrayBuffer());
      return extractMp4Cover(metadata);
    }
    position += boxSize;
  }
  return null;
}

/*
 * Image data is extracted only from embedded picture metadata; audio bytes are
 * never copied into memory just to look for album art.
 */
async function extractCoverArt(file) {
  const extension = getAudioExtension(file.name);
  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());

  if (extension === ".mp3" || readAscii(header, 0, 3) === "ID3") {
    if (header.length < 10 || readAscii(header, 0, 3) !== "ID3") return null;
    const tagSize = readSyncSafeUint32(header, 6);
    const maxTagSize = 32 * 1024 * 1024;
    if (tagSize <= 0 || tagSize > maxTagSize || tagSize + 10 > file.size) return null;
    const tag = new Uint8Array(await file.slice(0, tagSize + 10).arrayBuffer());
    return extractId3Cover(tag);
  }

  if (extension === ".flac" || readAscii(header, 0, 4) === "fLaC") {
    return extractFlacCoverFromFile(file);
  }

  if (extension === ".m4a" || extension === ".mp4" || readAscii(header, 4, 4) === "ftyp") {
    return extractMp4CoverFromFile(file);
  }

  return null;
}

function clearArtwork() {
  artworkRequest += 1;
  artwork.classList.remove("has-cover");
  miniArtwork.classList.remove("is-playing");
  coverArt.removeAttribute("src");
  coverArt.hidden = true;
  miniCoverArt.removeAttribute("src");
  miniCoverArt.hidden = true;
}

async function updateArtwork(track) {
  const request = ++artworkRequest;
  artwork.classList.remove("has-cover");
  coverArt.removeAttribute("src");
  coverArt.hidden = true;
  miniCoverArt.removeAttribute("src");
  miniCoverArt.hidden = true;

  if (!track) {
    clearArtwork();
    return;
  }
  if (!SHOW_TRACK_COVER_ART || !track.file) return;

  try {
    if (!track.coverLoaded) {
      const image = await extractCoverArt(track.file);
      track.coverLoaded = true;
      if (image) track.coverUrl = URL.createObjectURL(image);
    }

    if (request !== artworkRequest || tracks[currentIndex] !== track) return;
    if (track.coverUrl) {
      coverArt.src = track.coverUrl;
      coverArt.hidden = false;
      miniCoverArt.src = track.coverUrl;
      miniCoverArt.hidden = false;
      artwork.classList.add("has-cover");
    }
  } catch (error) {
    if (request === artworkRequest) {
      setStatus(error instanceof Error ? `Не удалось прочитать обложку файла «${track.name}».` : "Не удалось прочитать обложку аудиофайла.");
    }
  }
}

function describeMediaError() {
  const file = tracks[currentIndex];
  if (!file) return "Не удалось открыть аудиофайл.";

  const extension = getAudioExtension(file.name);
  const format = extension ? ` (${extension.slice(1).toUpperCase()})` : "";
  switch (audio.error?.code) {
    case MediaError.MEDIA_ERR_ABORTED:
      return "Воспроизведение файла было прервано.";
    case MediaError.MEDIA_ERR_NETWORK:
      return `Не удалось прочитать файл «${file.name}». Проверьте доступ к файлу и попробуйте добавить его снова.`;
    case MediaError.MEDIA_ERR_DECODE:
      return `Файл «${file.name}» повреждён или содержит неподдерживаемый аудиокодек${format}. Попробуйте другой файл.`;
    case MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED:
      return `Не удалось прочитать «${file.name}»${format}: формат или кодек может не поддерживаться браузером, либо файл повреждён. Попробуйте MP3 или WAV либо откройте файл в другом браузере.`;
    default:
      return `Не удалось воспроизвести «${file.name}». Попробуйте MP3, WAV, AAC или OGG.`;
  }
}

function setStatus(message = "") {
  status.textContent = message;
}

function setParam(param, value) {
  if (!param || !audioContext) return;
  param.setTargetAtTime(value, audioContext.currentTime, 0.015);
}

function getEqualizerValues() {
  return eqBandElements.map(({ gain, frequency }) => ({
    gain: Number(gain.value),
    frequency: Number(frequency.value),
  }));
}

function updateAudioControlLabels() {
  const preamp = Number(audioControls.preamp.value);
  document.querySelector("#preamp-value").textContent = `${preamp > 0 ? "+" : ""}${preamp} дБ`;
  const preampProgress = (preamp - Number(audioControls.preamp.min)) /
    (Number(audioControls.preamp.max) - Number(audioControls.preamp.min));
  preampDial.style.setProperty("--preamp-angle", `${-135 + preampProgress * 270}deg`);
  document.querySelector("#highpass-value").textContent = `${audioControls.highpass.value} Гц`;
  document.querySelector("#lowpass-value").textContent = `${formatFrequency(Number(audioControls.lowpass.value))}`;

  const balance = Number(audioControls.balance.value);
  document.querySelector("#balance-value").textContent = Math.abs(balance) < 0.01
    ? "По центру"
    : `${balance < 0 ? "Левый" : "Правый"} ${Math.round(Math.abs(balance) * 100)}%`;
  document.querySelector("#stereo-value").textContent = `${audioControls.stereoWidth.value}%`;
  document.querySelector("#q-value").textContent = Number(eqQ.value).toFixed(1);
}

function isEqualizerEnabled() {
  return eqActive.getAttribute("aria-pressed") === "true";
}

function setEqualizerEnabled(enabled) {
  eqActive.setAttribute("aria-pressed", String(enabled));
  eqActive.classList.toggle("is-disabled", !enabled);
  document.querySelector(".eq-toggle-label").textContent = enabled ? "ВКЛ" : "ВЫКЛ";
}

function formatFrequency(frequency) {
  return frequency >= 1000
    ? `${Number((frequency / 1000).toFixed(1))} кГц`
    : `${frequency} Гц`;
}

function updateEqualizerBand(index) {
  const band = eqBandElements[index];
  if (!band) return;

  const gain = Number(band.gain.value);
  const frequency = Number(band.frequency.value);
  band.value.textContent = `${gain > 0 ? "+" : ""}${gain} дБ`;
  band.gain.setAttribute("aria-label", `Усиление полосы ${formatFrequency(frequency)}`);
  band.frequency.setAttribute("aria-label", `Центральная частота полосы ${index + 1} в герцах`);
  drawEqualizerCurve();
  if (!eqFilters[index]) return;

  const nyquist = audioContext.sampleRate / 2;
  setParam(eqFilters[index].gain, isEqualizerEnabled() ? gain : 0);
  setParam(eqFilters[index].frequency, Math.min(frequency, nyquist));
}

function updateStereoWidth() {
  if (stereoGains.length !== 4) return;
  const width = Number(audioControls.stereoWidth.value) / 100;
  const direct = (1 + width) / 2;
  const cross = (1 - width) / 2;
  [direct, cross, cross, direct].forEach((gain, index) => {
    setParam(stereoGains[index].gain, gain);
  });
}

function updateAudioGraph() {
  if (!audioContext) return;

  setParam(preampNode.gain, 10 ** (Number(audioControls.preamp.value) / 20));
  setParam(highpassNode.frequency, Math.min(Number(audioControls.highpass.value), audioContext.sampleRate / 2));
  setParam(lowpassNode.frequency, Math.min(Number(audioControls.lowpass.value), audioContext.sampleRate / 2));
  setParam(stereoPanner.pan, Number(audioControls.balance.value));

  eqFilters.forEach((filter, index) => {
    filter.Q.value = Number(eqQ.value);
    updateEqualizerBand(index);
  });
  updateStereoWidth();

  limiterNode.threshold.value = audioControls.limiter.checked ? -1 : 0;
  limiterNode.knee.value = 0;
  limiterNode.ratio.value = audioControls.limiter.checked ? 20 : 1;
  limiterNode.attack.value = 0.003;
  limiterNode.release.value = 0.12;
}

function saveAudioSettings() {
  try {
    const settings = {
      bands: getEqualizerValues(),
      preset: preset.value,
      q: Number(eqQ.value),
      volume: Number(volumeControl.value),
      preamp: Number(audioControls.preamp.value),
      highpass: Number(audioControls.highpass.value),
      lowpass: Number(audioControls.lowpass.value),
      balance: Number(audioControls.balance.value),
      stereoWidth: Number(audioControls.stereoWidth.value),
      limiter: audioControls.limiter.checked,
      equalizerEnabled: isEqualizerEnabled(),
    };
    localStorage.setItem(audioStorageKey, JSON.stringify(settings));
    setStatus();
  } catch (error) {
    setStatus(error instanceof Error ? "Не удалось сохранить настройки звука." : "Ошибка сохранения звука.");
  }
}

function restoreAudioSettings() {
  try {
    const stored = localStorage.getItem(audioStorageKey);
    if (!stored) return;
    const settings = JSON.parse(stored);
    const setRange = (input, value) => {
      if (Number.isFinite(value)) {
        input.value = String(Math.min(Number(input.max), Math.max(Number(input.min), value)));
      }
    };

    if (Array.isArray(settings.bands)) {
      settings.bands.slice(0, eqBandElements.length).forEach((band, index) => {
        if (!band || typeof band !== "object") return;
        setRange(eqBandElements[index].gain, band.gain);
        setRange(eqBandElements[index].frequency, band.frequency);
      });
    }

    preset.value = presets[settings.preset] ? settings.preset : "custom";
    setRange(eqQ, settings.q);
    setRange(volumeControl, settings.volume);
    setRange(audioControls.preamp, settings.preamp);
    setRange(audioControls.highpass, settings.highpass);
    setRange(audioControls.lowpass, settings.lowpass);
    setRange(audioControls.balance, settings.balance);
    setRange(audioControls.stereoWidth, settings.stereoWidth);
    if (typeof settings.limiter === "boolean") audioControls.limiter.checked = settings.limiter;
    if (typeof settings.equalizerEnabled === "boolean") setEqualizerEnabled(settings.equalizerEnabled);
    audio.volume = Number(volumeControl.value);
    eqBandElements.forEach((_, index) => updateEqualizerBand(index));
    updateAudioControlLabels();
  } catch (error) {
    setStatus(error instanceof Error ? "Не удалось загрузить настройки звука." : "Ошибка загрузки звука.");
  }
}

function openBackgroundDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(backgroundDatabaseName, 1);
    let settled = false;
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(backgroundStoreName)) {
        request.result.createObjectStore(backgroundStoreName, { keyPath: "theme" });
      }
    };
    request.onsuccess = () => {
      request.result.onversionchange = () => request.result.close();
      if (settled) {
        request.result.close();
        return;
      }
      settled = true;
      resolve(request.result);
    };
    request.onerror = () => {
      if (settled) return;
      settled = true;
      reject(request.error || new Error("Could not open background storage"));
    };
    request.onblocked = () => {
      if (settled) return;
      settled = true;
      reject(new Error("Background storage is blocked by another page"));
    };
  });
}

async function readCustomBackground(theme) {
  const database = await openBackgroundDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(backgroundStoreName, "readonly");
    const request = transaction.objectStore(backgroundStoreName).get(theme);
    transaction.oncomplete = () => database.close();
    transaction.onerror = () => {
      database.close();
      reject(transaction.error || new Error("Could not read background storage"));
    };
    transaction.onabort = () => {
      database.close();
      reject(transaction.error || new Error("Background storage read was cancelled"));
    };
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error || new Error("Could not read custom background"));
  });
}

async function writeCustomBackground(record) {
  const database = await openBackgroundDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(backgroundStoreName, "readwrite");
    transaction.objectStore(backgroundStoreName).put(record);
    transaction.oncomplete = () => {
      database.close();
      resolve();
    };
    transaction.onerror = () => {
      database.close();
      reject(transaction.error || new Error("Could not save background"));
    };
    transaction.onabort = () => {
      database.close();
      reject(transaction.error || new Error("Background save was cancelled"));
    };
  });
}

async function deleteCustomBackground(theme) {
  const database = await openBackgroundDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(backgroundStoreName, "readwrite");
    transaction.objectStore(backgroundStoreName).delete(theme);
    transaction.oncomplete = () => {
      database.close();
      resolve();
    };
    transaction.onerror = () => {
      database.close();
      reject(transaction.error || new Error("Could not remove background"));
    };
    transaction.onabort = () => {
      database.close();
      reject(transaction.error || new Error("Background removal was cancelled"));
    };
  });
}

function displayCustomBackground(record) {
  if (customBackgroundUrl) URL.revokeObjectURL(customBackgroundUrl);
  customBackgroundUrl = null;
  customBackgroundElement.replaceChildren();
  if (!record) {
    backgroundName.textContent = "Фон по умолчанию";
    clearBackgroundButton.disabled = true;
    return;
  }
  if (!(record.blob instanceof Blob)) {
    throw new Error("Stored background file is invalid");
  }
  const mediaType = record.type || record.blob.type;
  if (!mediaType.startsWith("image/") && !mediaType.startsWith("video/")) {
    throw new Error("Stored background file type is unsupported");
  }

  customBackgroundUrl = URL.createObjectURL(record.blob);
  const media = mediaType.startsWith("video/")
    ? document.createElement("video")
    : document.createElement("img");
  media.src = customBackgroundUrl;
  media.addEventListener("error", () => {
    setStatus("Не удалось отобразить выбранный файл фона.");
  }, { once: true });
  if (media instanceof HTMLVideoElement) {
    media.autoplay = true;
    media.loop = true;
    media.muted = true;
    media.playsInline = true;
  }
  customBackgroundElement.replaceChildren(media);
  backgroundName.textContent = record.name || "Пользовательский фон";
  clearBackgroundButton.disabled = false;
  if (media instanceof HTMLVideoElement) {
    media.play().catch(() => setStatus("Не удалось запустить видеофайл фона."));
  }
}

function getBackgroundMediaType(file) {
  const declaredType = file.type.toLowerCase();
  if (declaredType.startsWith("image/") || declaredType.startsWith("video/")) return declaredType;
  const extension = file.name.split(".").pop().toLowerCase();
  const knownTypes = {
    avif: "image/avif",
    bmp: "image/bmp",
    gif: "image/gif",
    jpeg: "image/jpeg",
    jpg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
    m4v: "video/mp4",
    mov: "video/quicktime",
    mp4: "video/mp4",
    ogg: "video/ogg",
    ogv: "video/ogg",
    webm: "video/webm",
  };
  return knownTypes[extension] || "";
}

async function loadCustomBackground(theme) {
  const requestId = ++customBackgroundRequestId;
  displayCustomBackground(null);
  try {
    const record = await readCustomBackground(theme);
    if (requestId !== customBackgroundRequestId || document.body.dataset.theme !== theme) return;
    displayCustomBackground(record);
  } catch (error) {
    if (requestId === customBackgroundRequestId) {
      setStatus(error instanceof Error ? "Не удалось загрузить сохранённый фон." : "Ошибка загрузки фона.");
    }
  }
}

function applyTheme(theme) {
  const customization = themeCustomizations[theme] || themeDefaults[theme];
  document.body.dataset.theme = theme;
  themeColorKeys.forEach((key) => {
    document.body.style.setProperty(themeColorProperties[key], customization[key]);
    themeControls[key].value = customization[key];
  });
  document.body.style.setProperty("--interface-opacity", `${100 - customization.transparency}%`);
  document.body.style.setProperty("--custom-background-opacity", String(customization.backgroundOpacity / 100));
  themeControls.transparency.value = String(customization.transparency);
  themeControls.transparencyValue.value = `${customization.transparency}%`;
  themeControls.backgroundOpacity.value = String(customization.backgroundOpacity);
  themeControls.backgroundOpacityValue.value = `${customization.backgroundOpacity}%`;
  themeButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.themeChoice === theme));
  });
}

function restoreTheme() {
  try {
    const storedTheme = localStorage.getItem(themeStorageKey);
    themeCustomizations = Object.fromEntries(
      [...availableThemes].map((theme) => [theme, { ...themeDefaults[theme] }]),
    );
    const storedCustomizations = localStorage.getItem(themeCustomizationStorageKey);
    if (storedCustomizations) {
      const saved = JSON.parse(storedCustomizations);
      if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
        throw new Error("Invalid theme customization settings");
      }
      [...availableThemes].forEach((theme) => {
        const customization = saved[theme];
        if (!customization || typeof customization !== "object") return;
        const defaults = themeDefaults[theme];
        themeCustomizations[theme] = {
          ...defaults,
          ...Object.fromEntries(themeColorKeys.map((key) => [
            key,
            typeof customization[key] === "string" && /^#[\da-f]{6}$/i.test(customization[key])
              ? customization[key]
              : defaults[key],
          ])),
          transparency: Number.isFinite(customization.transparency)
            ? Math.min(55, Math.max(0, customization.transparency))
            : defaults.transparency,
          backgroundOpacity: Number.isFinite(customization.backgroundOpacity)
            ? Math.min(100, Math.max(0, customization.backgroundOpacity))
            : defaults.backgroundOpacity,
        };
      });
    }
    applyTheme(availableThemes.has(storedTheme) ? storedTheme : "chrome");
  } catch (error) {
    themeCustomizations = Object.fromEntries(
      [...availableThemes].map((theme) => [theme, { ...themeDefaults[theme] }]),
    );
    applyTheme("chrome");
    setStatus(error instanceof Error ? "Не удалось загрузить тему оформления." : "Ошибка загрузки темы.");
  }
}

function saveThemeCustomization() {
  const theme = document.body.dataset.theme;
  themeCustomizations[theme] = {
    ...Object.fromEntries(themeColorKeys.map((key) => [key, themeControls[key].value])),
    transparency: Number(themeControls.transparency.value),
    backgroundOpacity: Number(themeControls.backgroundOpacity.value),
  };
  applyTheme(theme);
  return persistThemeCustomizations();
}

function persistThemeCustomizations() {
  try {
    localStorage.setItem(themeCustomizationStorageKey, JSON.stringify(themeCustomizations));
    return true;
  } catch (error) {
    setStatus(error instanceof Error ? "Не удалось сохранить настройку темы." : "Ошибка сохранения темы.");
    return false;
  }
}

async function resetThemeCustomization(theme, removeBackground) {
  try {
    if (removeBackground) await deleteCustomBackground(theme);
    themeCustomizations[theme] = { ...themeDefaults[theme] };
    const saved = persistThemeCustomizations();

    if (document.body.dataset.theme === theme) {
      applyTheme(theme);
      displayCustomBackground(null);
    }
    if (saved) {
      const themeName = themeButtons.find((button) => button.dataset.themeChoice === theme)?.textContent.trim() || theme;
      setStatus(`Настройки темы «${themeName}» сброшены.`);
    }
  } catch (error) {
    setStatus(error instanceof Error
      ? `Не удалось сбросить настройки темы: ${error.message}`
      : "Не удалось сбросить настройки темы.");
  }
}

function ensureAudioGraph() {
  if (audioContext) return;

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    throw new Error("Эквалайзер не поддерживается этим браузером.");
  }

  audioContext = new AudioContextClass();
  source = audioContext.createMediaElementSource(audio);
  preampNode = audioContext.createGain();
  eqFilters = eqBandElements.map((band, index) => {
    const filter = audioContext.createBiquadFilter();
    filter.type = index === 0 ? "lowshelf" : index === eqBandElements.length - 1 ? "highshelf" : "peaking";
    filter.frequency.value = Number(band.frequency.value);
    filter.Q.value = Number(eqQ.value);
    filter.gain.value = Number(band.gain.value);
    return filter;
  });

  highpassNode = audioContext.createBiquadFilter();
  highpassNode.type = "highpass";
  lowpassNode = audioContext.createBiquadFilter();
  lowpassNode.type = "lowpass";
  stereoPanner = audioContext.createStereoPanner();
  stereoSplitter = audioContext.createChannelSplitter(2);
  stereoMerger = audioContext.createChannelMerger(2);
  stereoGains = Array.from({ length: 4 }, () => audioContext.createGain());
  limiterNode = audioContext.createDynamicsCompressor();
  audioAnalyser = audioContext.createAnalyser();
  audioAnalyser.fftSize = 2048;
  audioAnalyser.smoothingTimeConstant = 0.72;
  waveformFrequencyData = new Uint8Array(audioAnalyser.frequencyBinCount);

  source.connect(preampNode);
  preampNode.connect(eqFilters[0]);
  eqFilters.slice(1).forEach((filter, index) => eqFilters[index].connect(filter));
  eqFilters[eqFilters.length - 1].connect(highpassNode);
  highpassNode.connect(lowpassNode);
  lowpassNode.connect(stereoPanner);
  stereoPanner.connect(stereoSplitter);
  stereoSplitter.connect(stereoGains[0], 0);
  stereoSplitter.connect(stereoGains[1], 1);
  stereoSplitter.connect(stereoGains[2], 0);
  stereoSplitter.connect(stereoGains[3], 1);
  stereoGains[0].connect(stereoMerger, 0, 0);
  stereoGains[1].connect(stereoMerger, 0, 0);
  stereoGains[2].connect(stereoMerger, 0, 1);
  stereoGains[3].connect(stereoMerger, 0, 1);
  stereoMerger.connect(limiterNode);
  limiterNode.connect(audioAnalyser);
  audioAnalyser.connect(audioContext.destination);
  updateAudioGraph();
}

function updatePlayButton() {
  const isPlaying = !audio.paused;
  document.body.classList.toggle("is-playing", isPlaying);
  playButton.classList.toggle("is-playing", isPlaying);
  playButton.setAttribute("aria-label", isPlaying ? "Приостановить" : "Воспроизвести");
  playButton.title = isPlaying ? "Приостановить" : "Воспроизвести";
}

function stopBeatWaveform() {
  if (waveformFrame) cancelAnimationFrame(waveformFrame);
  waveformFrame = 0;
  waveformLevels = [];
  waveformBars.forEach((bar) => {
    bar.style.removeProperty("--wave-scale");
    bar.style.removeProperty("opacity");
  });
  bassEnvelope = 0;
  waveformBeat = 0;
}

function startBeatWaveform() {
  if (!audioAnalyser || waveformFrame || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  waveformLevels = waveformBars.map(() => 0.25);
  bassEnvelope = 0;
  waveformBeat = 0;
  lastWaveformBeatAt = 0;
  const binFrequency = audioContext.sampleRate / audioAnalyser.fftSize;

  const drawWaveform = () => {
    if (audio.paused || !audioAnalyser) {
      stopBeatWaveform();
      return;
    }

    audioAnalyser.getByteFrequencyData(waveformFrequencyData);
    const bassStart = Math.max(1, Math.floor(35 / binFrequency));
    const bassEnd = Math.min(waveformFrequencyData.length, Math.ceil(180 / binFrequency));
    let bassSum = 0;
    for (let bin = bassStart; bin < bassEnd; bin += 1) bassSum += waveformFrequencyData[bin];
    const bassLevel = bassEnd > bassStart ? bassSum / (bassEnd - bassStart) / 255 : 0;
    const now = performance.now();

    if (bassLevel > Math.max(0.16, bassEnvelope * 1.4) && now - lastWaveformBeatAt > 180) {
      waveformBeat = 1;
      lastWaveformBeatAt = now;
    }
    bassEnvelope += (bassLevel - bassEnvelope) * (bassLevel > bassEnvelope ? 0.12 : 0.035);
    waveformBeat *= 0.84;

    const minimumFrequency = 35;
    const maximumFrequency = Math.min(13000, audioContext.sampleRate / 2);
    const frequencyRatio = maximumFrequency / minimumFrequency;
    waveformBars.forEach((bar, index) => {
      const lowFrequency = minimumFrequency * frequencyRatio ** (index / waveformBars.length);
      const highFrequency = minimumFrequency * frequencyRatio ** ((index + 1) / waveformBars.length);
      const firstBin = Math.min(waveformFrequencyData.length - 1, Math.max(1, Math.floor(lowFrequency / binFrequency)));
      const lastBin = Math.min(waveformFrequencyData.length, Math.max(firstBin + 1, Math.ceil(highFrequency / binFrequency)));
      let sum = 0;
      for (let bin = firstBin; bin < lastBin; bin += 1) sum += waveformFrequencyData[bin];
      const level = lastBin > firstBin ? sum / (lastBin - firstBin) / 255 : 0;
      const beatAccent = waveformBeat * (1 - (index / waveformBars.length) * 0.65);
      const target = Math.min(1.35, 0.14 + level * 1.35 + beatAccent * 0.55);
      const previous = waveformLevels[index];
      waveformLevels[index] = previous + (target - previous) * (target > previous ? 0.58 : 0.18);
      bar.style.setProperty("--wave-scale", waveformLevels[index].toFixed(3));
      bar.style.opacity = (0.4 + Math.min(0.6, level * 0.65 + beatAccent * 0.16)).toFixed(2);
    });

    waveformFrame = requestAnimationFrame(drawWaveform);
  };

  waveformFrame = requestAnimationFrame(drawWaveform);
}

function getTrackKey(track) {
  if (typeof track.key === "string") return track.key;
  return `${track.file.name}\u0000${track.file.size}\u0000${track.file.lastModified}`;
}

function requestPersistentLibrary(command, mode) {
  if (!webviewBridge) return Promise.reject(new Error("Локальная медиатека доступна только в приложении SexPlayer."));
  const requestId = `library-${Date.now()}-${++libraryRequestSequence}`;

  return new Promise((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      pendingLibraryRequests.delete(requestId);
      reject(new Error("Приложение не ответило на запрос медиатеки."));
    }, 10 * 60 * 1000);
    pendingLibraryRequests.set(requestId, { resolve, reject, timeout });
    try {
      webviewBridge.postMessage(JSON.stringify({
        type: "library-request",
        requestId,
        command,
        mode,
      }));
    } catch (error) {
      window.clearTimeout(timeout);
      pendingLibraryRequests.delete(requestId);
      reject(error);
    }
  });
}

function handlePersistentLibraryResponse(message) {
  if (!message || typeof message !== "object" || message.type !== "library-response") return false;
  const pending = pendingLibraryRequests.get(message.requestId);
  if (!pending) return true;

  window.clearTimeout(pending.timeout);
  pendingLibraryRequests.delete(message.requestId);
  if (message.success) pending.resolve(message);
  else pending.reject(new Error(message.error || "Не удалось выполнить операцию с медиатекой."));
  return true;
}

function createPersistentTrack(record) {
  if (!record || typeof record.key !== "string" || typeof record.name !== "string" ||
      !Number.isFinite(record.size) || !Number.isFinite(record.lastModified) ||
      typeof record.album !== "string" || typeof record.url !== "string") {
    throw new Error("Приложение вернуло некорректные данные аудиофайла.");
  }
  const url = new URL(record.url);
  if (url.origin !== "https://sexplayer-library.local") {
    throw new Error("Приложение вернуло недопустимый адрес аудиофайла.");
  }
  return {
    ...record,
    file: null,
    url: url.href,
    coverUrl: null,
    coverLoaded: false,
  };
}

async function restorePersistentLibrary() {
  try {
    const response = await requestPersistentLibrary("list");
    const records = response.payload?.tracks;
    if (!Array.isArray(records)) throw new Error("Приложение вернуло некорректный список медиатеки.");
    tracks = records.map(createPersistentTrack);
    const missingCount = Number(response.payload?.missingCount) || 0;
    setStatus(missingCount > 0
      ? `Не удалось найти ${formatTrackCount(missingCount)} в сохранённой медиатеке. Добавьте эти файлы заново.`
      : "");
  } catch (error) {
    setStatus(error instanceof Error
      ? `Не удалось загрузить медиатеку: ${error.message}`
      : "Не удалось загрузить медиатеку.");
  } finally {
    libraryReady = true;
    renderPlaylist();
  }
}

async function importPersistentLibrary(mode) {
  if (!libraryReady) {
    setStatus("Подождите, пока загрузится медиатека.");
    return;
  }

  setStatus("Выберите аудиофайлы для копирования в медиатеку SexPlayer.");
  try {
    const response = await requestPersistentLibrary("import", mode);
    if (response.cancelled) {
      setStatus();
      return;
    }
    const records = response.payload?.tracks;
    if (!Array.isArray(records)) throw new Error("Приложение вернуло некорректный список добавленных файлов.");
    const importedTracks = records.map(createPersistentTrack);
    const importedKeys = new Set(tracks.map(getTrackKey));
    const uniqueTracks = importedTracks.filter((track) => !importedKeys.has(getTrackKey(track)));
    if (uniqueTracks.length !== importedTracks.length) {
      throw new Error("В ответе приложения обнаружены повторяющиеся треки.");
    }

    tracks.push(...uniqueTracks);
    let playlistSaved = true;
    const activePlaylist = currentView === "playlist"
      ? userPlaylists.find((playlist) => playlist.id === selectedPlaylistId)
      : null;
    if (activePlaylist && uniqueTracks.length > 0) {
      const playlistKeys = new Set(activePlaylist.trackKeys);
      uniqueTracks.forEach((track) => playlistKeys.add(getTrackKey(track)));
      activePlaylist.trackKeys = [...playlistKeys];
      playlistSaved = saveUserPlaylists();
    }
    if (currentIndex < 0 && tracks.length > 0) {
      trackTitle.textContent = "Выберите трек";
      trackSubtitle.textContent = `${tracks.length} ${tracks.length === 1 ? "файл добавлен" : "файлов добавлено"}`;
      miniTrackTitle.textContent = "Выберите трек";
      miniTrackSubtitle.textContent = `${tracks.length} файлов в медиатеке`;
    }
    renderPlaylist();

    const messages = [];
    if (uniqueTracks.length > 0) messages.push(`Сохранено в медиатеку: ${uniqueTracks.length}.`);
    const duplicateCount = Number(response.payload?.duplicateCount) || 0;
    if (duplicateCount > 0) messages.push(`Уже было добавлено: ${duplicateCount}.`);
    const unsupportedCount = Number(response.payload?.unsupportedCount) || 0;
    if (unsupportedCount > 0) messages.push(`Пропущено неподдерживаемых файлов: ${unsupportedCount}.`);
    if (messages.length === 0) messages.push("Новых аудиофайлов не найдено.");
    if (!playlistSaved) messages.push("Не удалось сохранить изменения плейлиста.");
    setStatus(messages.join(" "));
  } catch (error) {
    setStatus(error instanceof Error
      ? `Не удалось сохранить медиатеку: ${error.message}`
      : "Не удалось сохранить медиатеку.");
  }
}

function openAudioPicker(mode = "files") {
  if (webviewBridge) {
    void importPersistentLibrary(mode);
    return;
  }
  (mode === "folder" ? folderPicker : filePicker).click();
}

function restoreFavorites() {
  try {
    const stored = localStorage.getItem(favoritesStorageKey);
    if (!stored) return;
    const keys = JSON.parse(stored);
    if (!Array.isArray(keys) || keys.some((key) => typeof key !== "string")) {
      throw new Error("Invalid favorites data");
    }
    favoriteTrackKeys = new Set(keys);
  } catch {
    favoriteTrackKeys = new Set();
    setStatus("Не удалось загрузить список избранного.");
  }
}

function saveFavorites() {
  try {
    localStorage.setItem(favoritesStorageKey, JSON.stringify([...favoriteTrackKeys]));
  } catch {
    setStatus("Не удалось сохранить список избранного.");
  }
}

function restoreUserPlaylists() {
  try {
    const stored = localStorage.getItem(playlistsStorageKey);
    if (!stored) return;
    const savedPlaylists = JSON.parse(stored);
    if (!Array.isArray(savedPlaylists) || savedPlaylists.some((playlist) =>
      !playlist || typeof playlist.id !== "string" || typeof playlist.name !== "string" ||
      !playlist.name.trim() || !Array.isArray(playlist.trackKeys) ||
      playlist.trackKeys.some((key) => typeof key !== "string")
    )) {
      throw new Error("Invalid playlist data");
    }
    userPlaylists = savedPlaylists.map((playlist) => ({
      id: playlist.id,
      name: playlist.name.trim(),
      trackKeys: [...new Set(playlist.trackKeys)],
    }));
  } catch {
    userPlaylists = [];
    setStatus("Не удалось загрузить список плейлистов.");
  }
}

function saveUserPlaylists() {
  try {
    localStorage.setItem(playlistsStorageKey, JSON.stringify(userPlaylists));
    return true;
  } catch {
    setStatus("Не удалось сохранить плейлисты.");
    return false;
  }
}

function renderUserPlaylists() {
  userPlaylistsElement.replaceChildren();
  userPlaylists.forEach((playlist) => {
    const button = document.createElement("button");
    button.className = `playlist-shortcut user-playlist-shortcut${currentView === "playlist" && playlist.id === selectedPlaylistId ? " is-active" : ""}`;
    button.type = "button";
    button.dataset.playlistId = playlist.id;
    button.setAttribute("aria-label", `${playlist.name}, ${formatTrackCount(playlist.trackKeys.length)}`);
    if (currentView === "playlist" && playlist.id === selectedPlaylistId) {
      button.setAttribute("aria-current", "page");
    }

    const icon = document.createElement("span");
    icon.className = "playlist-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "♫";
    const name = document.createElement("span");
    name.className = "playlist-shortcut-name";
    name.textContent = playlist.name;
    const count = document.createElement("span");
    count.className = "shortcut-count";
    count.textContent = String(playlist.trackKeys.length);
    button.append(icon, name, count);
    button.addEventListener("click", () => {
      selectedPlaylistId = playlist.id;
      playlistAddMode = false;
      setCurrentView("playlist");
    });
    userPlaylistsElement.append(button);
  });
}

function addTrackToPlaylist(playlist, track) {
  const key = getTrackKey(track);
  if (playlist.trackKeys.includes(key)) return;
  playlist.trackKeys.push(key);
  const saved = saveUserPlaylists();
  renderPlaylist();
  if (saved) setStatus(`Добавлено в плейлист «${playlist.name}».`);
}

function removeTrackFromPlaylist(playlist, track) {
  const key = getTrackKey(track);
  playlist.trackKeys = playlist.trackKeys.filter((trackKey) => trackKey !== key);
  const saved = saveUserPlaylists();
  renderPlaylist();
  if (saved) setStatus(`Трек удалён из плейлиста «${playlist.name}».`);
}

function toggleFavorite(track) {
  const key = getTrackKey(track);
  if (favoriteTrackKeys.has(key)) favoriteTrackKeys.delete(key);
  else favoriteTrackKeys.add(key);
  saveFavorites();
  renderPlaylist();
}

function setCurrentView(view, keepAlbum = false) {
  if (!keepAlbum) albumFilter = null;
  if (view !== "playlist") playlistAddMode = false;
  currentView = view;
  document.querySelector("#overview-view").hidden = view !== "overview";
  document.querySelector("#library-view").hidden = !["tracks", "albums", "favorites", "playlist"].includes(view);
  document.querySelector("#settings-view").hidden = view !== "settings";
  document.querySelector("#equalizer-view").hidden = view !== "overview";

  document.querySelectorAll(".side-nav [data-view]").forEach((link) => {
    const isActive = link.dataset.view === view;
    link.classList.toggle("is-active", isActive);
    if (isActive) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });

  openFolderButton.hidden = view !== "tracks";
  backToAlbumsButton.hidden = view !== "tracks" || albumFilter === null;
  renderUserPlaylists();
  renderLibraryView();
}

function appendLibraryEmptyState(title, message) {
  const empty = document.createElement("div");
  empty.className = "empty-state library-empty-state";
  const heading = document.createElement("p");
  heading.textContent = title;
  const description = document.createElement("span");
  description.textContent = message;
  empty.append(heading, description);
  libraryViewContent.append(empty);
}

function createLibraryTrackRow(track, index, playlistAction = null) {
  const row = document.createElement("div");
  row.className = `track-row library-track-row${index === currentIndex ? " active" : ""}`;

  const number = document.createElement("span");
  number.className = "track-index";
  number.textContent = index === currentIndex && !audio.paused ? "♫" : String(index + 1).padStart(2, "0");

  const title = document.createElement("button");
  title.className = "library-track-title";
  title.type = "button";
  title.textContent = track.name.replace(/\.[^.]+$/, "");
  title.setAttribute("aria-label", `Воспроизвести ${title.textContent}`);
  title.addEventListener("click", () => selectTrack(index, true));

  const album = document.createElement("span");
  album.className = "library-track-album";
  album.textContent = track.album || "Без альбома";

  const size = document.createElement("span");
  size.className = "track-size";
  size.textContent = formatSize(track.size);

  const favorite = document.createElement("button");
  const isFavorite = favoriteTrackKeys.has(getTrackKey(track));
  favorite.className = `track-favorite${isFavorite ? " is-favorite" : ""}`;
  favorite.type = "button";
  favorite.textContent = isFavorite ? "♥" : "♡";
  favorite.setAttribute("aria-label", isFavorite ? "Убрать из избранного" : "Добавить в избранное");
  favorite.setAttribute("aria-pressed", String(isFavorite));
  favorite.addEventListener("click", () => toggleFavorite(track));

  row.append(number, title, album, size, favorite);
  if (playlistAction) {
    const action = document.createElement("button");
    const trackKey = getTrackKey(track);
    const alreadyAdded = playlistAction.playlist.trackKeys.includes(trackKey);
    action.className = "track-playlist-action";
    action.type = "button";
    if (playlistAction.mode === "add") {
      action.textContent = alreadyAdded ? "✓" : "+";
      action.disabled = alreadyAdded;
      action.setAttribute("aria-label", alreadyAdded
        ? `Уже в плейлисте «${playlistAction.playlist.name}»`
        : `Добавить в плейлист «${playlistAction.playlist.name}»`);
      action.addEventListener("click", () => addTrackToPlaylist(playlistAction.playlist, track));
    } else {
      action.textContent = "−";
      action.setAttribute("aria-label", `Удалить из плейлиста «${playlistAction.playlist.name}»`);
      action.addEventListener("click", () => removeTrackFromPlaylist(playlistAction.playlist, track));
    }
    row.classList.add("has-playlist-action");
    row.append(action);
  }
  return row;
}

function renderLibraryView() {
  if (!["tracks", "albums", "favorites", "playlist"].includes(currentView)) return;
  libraryViewContent.replaceChildren();
  libraryDescription.textContent = "";
  libraryDescription.hidden = true;

  const isPlaylistView = currentView === "playlist";
  const selectedPlaylist = userPlaylists.find((playlist) => playlist.id === selectedPlaylistId);
  playlistAddModeButton.hidden = !isPlaylistView;
  playlistAddModeButton.textContent = playlistAddMode ? "Готово" : "Добавить треки";
  const addMusicButton = document.querySelector(".library-add-action[data-open-files]");
  addMusicButton.textContent = isPlaylistView ? "+ Добавить файлы" : "+ Добавить музыку";

  const query = document.querySelector("#library-search").value.trim().toLocaleLowerCase();
  const visibleTracks = tracks
    .map((track, index) => ({ track, index }))
    .filter(({ track }) => {
      const searchable = `${track.name} ${track.album || ""}`.toLocaleLowerCase();
      return !query || searchable.includes(query);
    });

  if (currentView === "albums") {
    libraryHeading.textContent = "Альбомы";
    libraryDescription.textContent = "Группировка по папкам, из которых добавлена музыка";
    libraryDescription.hidden = false;
    const albums = new Map();
    visibleTracks.forEach(({ track, index }) => {
      const name = track.album || "";
      if (!albums.has(name)) albums.set(name, []);
      albums.get(name).push({ track, index });
    });

    if (albums.size === 0) {
      appendLibraryEmptyState("Альбомов пока нет", "Добавьте папку с музыкой, чтобы сгруппировать треки по альбомам.");
      return;
    }

    const grid = document.createElement("div");
    grid.className = "album-grid";
    albums.forEach((items, name) => {
      const card = document.createElement("button");
      card.className = "album-card";
      card.type = "button";
      card.setAttribute("aria-label", `Открыть альбом ${name || "Без альбома"}`);

      const cover = document.createElement("span");
      cover.className = "album-cover";
      cover.setAttribute("aria-hidden", "true");
      cover.textContent = name ? name.slice(0, 1).toLocaleUpperCase() : "♫";

      const details = document.createElement("span");
      details.className = "album-details";
      const title = document.createElement("strong");
      title.textContent = name || "Без альбома";
      const count = document.createElement("span");
      count.textContent = formatTrackCount(items.length);
      details.append(title, count);
      card.append(cover, details);
      card.addEventListener("click", () => {
        albumFilter = name;
        setCurrentView("tracks", true);
      });
      grid.append(card);
    });
    libraryViewContent.append(grid);
    return;
  }

  const isFavoritesView = currentView === "favorites";
  if (isPlaylistView && !selectedPlaylist) {
    libraryHeading.textContent = "Плейлист";
    libraryDescription.textContent = "Выберите плейлист в боковом меню.";
    libraryDescription.hidden = false;
    appendLibraryEmptyState("Плейлист не найден", "Создайте новый плейлист или выберите существующий.");
    return;
  }

  libraryHeading.textContent = isPlaylistView
    ? selectedPlaylist.name
    : isFavoritesView
      ? "Избранное"
      : albumFilter === null ? "Все треки" : albumFilter || "Без альбома";
  const matchingTracks = visibleTracks.filter(({ track }) => {
    if (isPlaylistView) {
      return playlistAddMode || selectedPlaylist.trackKeys.includes(getTrackKey(track));
    }
    if (isFavoritesView) return favoriteTrackKeys.has(getTrackKey(track));
    if (albumFilter !== null) return (track.album || "") === albumFilter;
    return true;
  });
  libraryDescription.textContent = isPlaylistView
    ? playlistAddMode
      ? `Выберите треки для плейлиста «${selectedPlaylist.name}».`
      : `${formatTrackCount(selectedPlaylist.trackKeys.length)} в плейлисте`
    : isFavoritesView
      ? `В избранном: ${formatTrackCount(matchingTracks.length)}`
      : albumFilter !== null
        ? `Альбом · ${formatTrackCount(matchingTracks.length)}`
        : "";
  libraryDescription.hidden = !libraryDescription.textContent;
  backToAlbumsButton.hidden = albumFilter === null;

  if (matchingTracks.length === 0) {
    if (isPlaylistView) {
      if (tracks.length === 0) {
        appendLibraryEmptyState(
          "Медиатека пуста",
          "Добавьте аудиофайлы, чтобы наполнить плейлист.",
        );
      } else if (selectedPlaylist.trackKeys.length === 0) {
        appendLibraryEmptyState("Плейлист пуст", "Нажмите «Добавить треки», чтобы выбрать музыку из медиатеки.");
      } else {
        appendLibraryEmptyState("Ничего не найдено", "Попробуйте изменить поисковый запрос.");
      }
    } else if (isFavoritesView) {
      if (tracks.length === 0) {
        appendLibraryEmptyState("Добавьте музыку", "Загруженные треки и их избранное появятся здесь.");
      } else if (tracks.some((track) => favoriteTrackKeys.has(getTrackKey(track)))) {
        appendLibraryEmptyState("Ничего не найдено", "Попробуйте изменить поисковый запрос.");
      } else {
        appendLibraryEmptyState("Избранное пока пусто", "Нажмите на сердечко рядом с треком, чтобы добавить его сюда.");
      }
    } else if (tracks.length === 0) {
      appendLibraryEmptyState("Медиатека пуста", "Добавьте музыку с компьютера, чтобы увидеть свои треки.");
    } else {
      appendLibraryEmptyState("Треки не найдены", "Попробуйте изменить поисковый запрос.");
    }
    return;
  }

  const list = document.createElement("div");
  list.className = "library-track-list";
  const playlistAction = isPlaylistView
    ? { playlist: selectedPlaylist, mode: playlistAddMode ? "add" : "remove" }
    : null;
  matchingTracks.forEach(({ track, index }) => list.append(createLibraryTrackRow(track, index, playlistAction)));
  libraryViewContent.append(list);
}

function renderPlaylist() {
  document.querySelector("#track-count").textContent = tracks.length;
  document.querySelector("#sidebar-track-count").textContent = tracks.length;
  renderUserPlaylists();
  renderLibraryView();
  playlistElement.replaceChildren();

  if (tracks.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.innerHTML = '<span class="empty-icon" aria-hidden="true">♫</span><p>Очередь пока пуста</p>';
    playlistElement.append(empty);
    return;
  }

  const search = document.querySelector("#library-search").value.trim().toLocaleLowerCase();
  tracks.forEach((track, index) => {
    const displayName = track.name.replace(/\.[^.]+$/, "");
    if (search && !displayName.toLocaleLowerCase().includes(search)) return;
    const row = document.createElement("div");
    row.className = `track-row${index === currentIndex ? " active" : ""}`;
    row.setAttribute("role", "button");
    row.setAttribute("tabindex", "0");
    row.setAttribute("aria-current", index === currentIndex ? "true" : "false");

    const number = document.createElement("span");
    number.className = "track-index";
    number.textContent = index === currentIndex && !audio.paused ? "♫" : String(index + 1).padStart(2, "0");

    const name = document.createElement("span");
    name.className = "track-name";
    name.textContent = displayName;

    const size = document.createElement("span");
    size.className = "track-size";
    size.textContent = formatSize(track.size);

    row.append(number, name, size);
    row.addEventListener("click", () => selectTrack(index, true));
    row.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectTrack(index, true);
      }
    });
    playlistElement.append(row);
  });

  if (!playlistElement.hasChildNodes()) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.innerHTML = '<p>Ничего не найдено</p><span>Измените запрос поиска</span>';
    playlistElement.append(empty);
  }
}

function selectTrack(index, autoplay = false, keepPlaybackOrder = false) {
  if (index < 0 || index >= tracks.length) return;
  if (!keepPlaybackOrder) {
    const playlist = currentView === "playlist" && !playlistAddMode
      ? userPlaylists.find((item) => item.id === selectedPlaylistId)
      : null;
    playbackTrackKeys = playlist?.trackKeys.includes(getTrackKey(tracks[index]))
      ? [...playlist.trackKeys]
      : null;
  }
  currentIndex = index;
  audio.pause();
  audio.removeAttribute("src");
  audio.load();
  audio.src = tracks[index].url;
  trackTitle.textContent = tracks[index].name.replace(/\.[^.]+$/, "");
  trackSubtitle.textContent = tracks[index].name;
  miniTrackTitle.textContent = tracks[index].name.replace(/\.[^.]+$/, "");
  miniTrackSubtitle.textContent = tracks[index].album || "";
  seek.value = 0;
  currentTime.textContent = "0:00";
  duration.textContent = "0:00";
  seek.disabled = false;
  playButton.disabled = false;
  updateArtwork(tracks[index]);
  setStatus();
  renderPlaylist();

  if (autoplay) playTrack();
}

async function playTrack() {
  if (currentIndex < 0) return;

  try {
    ensureAudioGraph();
    if (audioContext.state === "suspended") await audioContext.resume();
    await audio.play();
    setStatus();
  } catch (error) {
    setStatus(audio.error || error instanceof DOMException && error.name === "NotSupportedError"
      ? describeMediaError()
      : error instanceof Error ? error.message : "Не удалось воспроизвести этот файл.");
  }
}

function moveTrack(step) {
  const indicesByKey = new Map(tracks.map((track, index) => [getTrackKey(track), index]));
  const trackIndices = playbackTrackKeys
    ? playbackTrackKeys
      .map((key) => indicesByKey.get(key))
      .filter(Number.isInteger)
    : tracks.map((_, index) => index);
  if (trackIndices.length === 0) return;
  const currentPosition = trackIndices.indexOf(currentIndex);
  const nextPosition = currentPosition < 0
    ? (step > 0 ? 0 : trackIndices.length - 1)
    : (currentPosition + step + trackIndices.length) % trackIndices.length;
  selectTrack(trackIndices[nextPosition], true, true);
}

function addAudioFiles(fileList) {
  const files = [...fileList];
  const selectedFiles = files.filter(isAudioFile);
  if (selectedFiles.length === 0) {
    if (files.length > 0) setStatus("Выберите аудиофайлы поддерживаемого формата.");
    return;
  }

  const rejectedCount = files.length - selectedFiles.length;
  const addedTracks = selectedFiles.map((file) => {
    const folders = (file.webkitRelativePath || "").split(/[\\/]/).filter(Boolean);
    return {
      name: file.name,
      size: file.size,
      file,
      album: folders.length > 1 ? folders[folders.length - 2] : "",
      url: URL.createObjectURL(getPlayableFile(file)),
      coverUrl: null,
      coverLoaded: false,
    };
  });
  tracks.push(...addedTracks);
  let playlistSaved = true;
  const activePlaylist = currentView === "playlist"
    ? userPlaylists.find((playlist) => playlist.id === selectedPlaylistId)
    : null;
  if (activePlaylist) {
    const playlistKeys = new Set(activePlaylist.trackKeys);
    addedTracks.forEach((track) => playlistKeys.add(getTrackKey(track)));
    activePlaylist.trackKeys = [...playlistKeys];
    playlistSaved = saveUserPlaylists();
  }
  albumFilter = null;
  if (currentIndex < 0) {
    trackTitle.textContent = "Выберите трек";
    trackSubtitle.textContent = `${tracks.length} ${tracks.length === 1 ? "файл добавлен" : "файлов добавлено"}`;
    miniTrackTitle.textContent = "Выберите трек";
    miniTrackSubtitle.textContent = `${tracks.length} файлов в очереди`;
  }
  if (rejectedCount > 0) {
    setStatus(`Добавлено файлов: ${addedTracks.length}. Пропущено неаудиофайлов: ${rejectedCount}.`);
  } else if (playlistSaved) {
    setStatus("");
  }
  renderPlaylist();
}

filePicker.addEventListener("change", () => {
  addAudioFiles(filePicker.files);
  filePicker.value = "";
});
folderPicker.addEventListener("change", () => {
  addAudioFiles(folderPicker.files);
  folderPicker.value = "";
});

playButton.addEventListener("click", () => {
  if (audio.paused) playTrack();
  else audio.pause();
});
document.querySelector("#previous").addEventListener("click", () => moveTrack(-1));
document.querySelector("#next").addEventListener("click", () => moveTrack(1));
volumeControl.addEventListener("input", () => {
  audio.volume = Number(volumeControl.value);
  saveAudioSettings();
});

seek.addEventListener("input", () => {
  if (Number.isFinite(audio.duration)) {
    audio.currentTime = (Number(seek.value) / 1000) * audio.duration;
  }
});

audio.addEventListener("loadedmetadata", () => {
  duration.textContent = formatTime(audio.duration);
});
audio.addEventListener("timeupdate", () => {
  currentTime.textContent = formatTime(audio.currentTime);
  if (Number.isFinite(audio.duration) && audio.duration > 0) {
    seek.value = Math.round((audio.currentTime / audio.duration) * 1000);
  }
});
audio.addEventListener("play", () => {
  miniArtwork.classList.add("is-playing");
  updatePlayButton();
  startBeatWaveform();
  renderPlaylist();
});
audio.addEventListener("pause", () => {
  miniArtwork.classList.remove("is-playing");
  updatePlayButton();
  stopBeatWaveform();
  renderPlaylist();
});
audio.addEventListener("ended", () => moveTrack(1));
audio.addEventListener("error", () => {
  if (audio.currentSrc) setStatus(describeMediaError());
});
coverArt.addEventListener("error", () => {
  coverArt.hidden = true;
  miniCoverArt.hidden = true;
  artwork.classList.remove("has-cover");
  setStatus("Обложка аудиофайла повреждена или использует неподдерживаемый формат изображения.");
});
miniCoverArt.addEventListener("error", () => { miniCoverArt.hidden = true; });

eqBandElements.forEach((band, index) => {
  band.gain.addEventListener("input", () => {
    updateEqualizerBand(index);
    preset.value = "custom";
    drawEqualizerCurve();
    saveAudioSettings();
  });
  band.frequency.addEventListener("change", () => {
    const frequency = Number(band.frequency.value);
    if (!Number.isFinite(frequency)) {
      band.frequency.value = String(defaultFrequencies[index]);
    } else {
      band.frequency.value = String(Math.min(20000, Math.max(20, frequency)));
    }
    updateEqualizerBand(index);
    preset.value = "custom";
    drawEqualizerCurve();
    saveAudioSettings();
  });
});

preset.addEventListener("change", () => {
  const values = presets[preset.value];
  if (!values) return;
  eqBandElements.forEach((band, index) => {
    band.gain.value = String(values[index]);
    updateEqualizerBand(index);
  });
  drawEqualizerCurve();
  saveAudioSettings();
});

eqQ.addEventListener("input", () => {
  updateAudioControlLabels();
  if (audioContext) updateAudioGraph();
  saveAudioSettings();
});

Object.values(audioControls).forEach((control) => {
  control.addEventListener("input", () => {
    updateAudioControlLabels();
    if (audioContext) updateAudioGraph();
    saveAudioSettings();
  });
  control.addEventListener("change", () => {
    updateAudioControlLabels();
    if (audioContext) updateAudioGraph();
    saveAudioSettings();
  });
});

preampDial.addEventListener("pointerdown", (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  preampDrag = {
    pointerId: event.pointerId,
    startY: event.clientY,
    startValue: Number(audioControls.preamp.value),
  };
  preampDial.setPointerCapture(event.pointerId);
  preampDial.classList.add("is-dragging");
  audioControls.preamp.focus({ preventScroll: true });
  event.preventDefault();
});

preampDial.addEventListener("pointermove", (event) => {
  if (!preampDrag || preampDrag.pointerId !== event.pointerId) return;
  const control = audioControls.preamp;
  const min = Number(control.min);
  const max = Number(control.max);
  const step = Number(control.step);
  const rawValue = preampDrag.startValue + (preampDrag.startY - event.clientY) * ((max - min) / 180);
  const steppedValue = min + Math.round((rawValue - min) / step) * step;
  control.value = String(Math.min(max, Math.max(min, steppedValue)));
  control.dispatchEvent(new Event("input", { bubbles: true }));
});

const endPreampDrag = (event) => {
  if (!preampDrag || preampDrag.pointerId !== event.pointerId) return;
  preampDrag = null;
  preampDial.classList.remove("is-dragging");
};
preampDial.addEventListener("pointerup", endPreampDrag);
preampDial.addEventListener("pointercancel", endPreampDrag);

document.querySelector("#reset-audio").addEventListener("click", () => {
  eqBandElements.forEach((band, index) => {
    band.gain.value = "0";
    band.frequency.value = String(defaultFrequencies[index]);
    updateEqualizerBand(index);
  });
  eqQ.value = "1";
  audioControls.preamp.value = "0";
  audioControls.highpass.value = "20";
  audioControls.lowpass.value = "20000";
  audioControls.balance.value = "0";
  audioControls.stereoWidth.value = "100";
  audioControls.limiter.checked = true;
  setEqualizerEnabled(true);
  volumeControl.value = "0.8";
  audio.volume = 0.8;
  preset.value = "flat";
  updateAudioControlLabels();
  if (audioContext) updateAudioGraph();
  saveAudioSettings();
});

eqActive.addEventListener("click", () => {
  setEqualizerEnabled(!isEqualizerEnabled());
  if (audioContext) updateAudioGraph();
  saveAudioSettings();
});

document.querySelector("#library-search").addEventListener("input", renderPlaylist);

document.querySelectorAll("[data-view]").forEach((button) => {
  button.addEventListener("click", (event) => {
    if (button instanceof HTMLAnchorElement) event.preventDefault();
    setCurrentView(button.dataset.view);
  });
});

document.querySelectorAll("[data-create-playlist]").forEach((button) => {
  button.addEventListener("click", () => {
    playlistForm.reset();
    playlistFormError.textContent = "";
    playlistDialog.showModal();
    playlistNameInput.focus();
  });
});

document.querySelector("[data-cancel-playlist]").addEventListener("click", () => playlistDialog.close());
playlistForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = playlistNameInput.value.trim();
  if (!name) {
    playlistFormError.textContent = "Введите название плейлиста.";
    playlistNameInput.focus();
    return;
  }
  if (userPlaylists.some((playlist) => playlist.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
    playlistFormError.textContent = "Плейлист с таким названием уже есть.";
    playlistNameInput.focus();
    return;
  }

  const id = window.crypto?.randomUUID?.() || `playlist-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  userPlaylists.push({ id, name, trackKeys: [] });
  selectedPlaylistId = id;
  playlistAddMode = false;
  const saved = saveUserPlaylists();
  playlistDialog.close();
  setCurrentView("playlist");
  if (saved) setStatus(`Создан плейлист «${name}».`);
});

playlistAddModeButton.addEventListener("click", () => {
  if (!userPlaylists.some((playlist) => playlist.id === selectedPlaylistId)) return;
  playlistAddMode = !playlistAddMode;
  renderLibraryView();
});

document.querySelectorAll("[data-open-files]").forEach((button) => {
  button.addEventListener("click", () => openAudioPicker("files"));
});

document.querySelectorAll("[data-action='toggle-play']").forEach((button) => {
  button.addEventListener("click", () => {
    if (currentIndex < 0) {
      openAudioPicker("files");
    } else if (audio.paused) {
      playTrack();
    } else {
      audio.pause();
    }
  });
});

document.querySelector("[data-settings]").addEventListener("click", () => {
  const settings = document.querySelector("#advanced-settings");
  setCurrentView("overview");
  settings.open = true;
  settings.scrollIntoView({ behavior: "smooth", block: "center" });
});

themeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const theme = button.dataset.themeChoice;
    if (!availableThemes.has(theme)) return;
    applyTheme(theme);
    loadCustomBackground(theme);
    try {
      localStorage.setItem(themeStorageKey, theme);
    } catch (error) {
      setStatus(error instanceof Error ? "Не удалось сохранить тему оформления." : "Ошибка сохранения темы.");
    }
  });
});

[...themeColorKeys.map((key) => themeControls[key]), themeControls.transparency, themeControls.backgroundOpacity]
  .forEach((control) => control.addEventListener("input", saveThemeCustomization));

chooseBackgroundButton.addEventListener("click", () => backgroundFileInput.click());
backgroundFileInput.addEventListener("change", async () => {
  const file = backgroundFileInput.files?.[0];
  if (!file) return;
  const type = getBackgroundMediaType(file);
  if (!type) {
    setStatus("Выберите файл изображения или видео поддерживаемого формата.");
    backgroundFileInput.value = "";
    return;
  }

  const theme = document.body.dataset.theme;
  const requestId = ++customBackgroundRequestId;
  chooseBackgroundButton.disabled = true;
  try {
    await writeCustomBackground({ theme, name: file.name, type, blob: file });
    if (requestId === customBackgroundRequestId && document.body.dataset.theme === theme) {
      displayCustomBackground({ theme, name: file.name, type, blob: file });
      setStatus();
    }
  } catch (error) {
    setStatus(error instanceof Error
      ? `Не удалось сохранить фон: ${error.message}`
      : "Не удалось сохранить выбранный фон.");
  } finally {
    chooseBackgroundButton.disabled = false;
    backgroundFileInput.value = "";
  }
});

clearBackgroundButton.addEventListener("click", async () => {
  const theme = document.body.dataset.theme;
  const requestId = ++customBackgroundRequestId;
  clearBackgroundButton.disabled = true;
  try {
    await deleteCustomBackground(theme);
    if (requestId === customBackgroundRequestId && document.body.dataset.theme === theme) {
      displayCustomBackground(null);
      setStatus();
    }
  } catch (error) {
    clearBackgroundButton.disabled = false;
    setStatus(error instanceof Error
      ? `Не удалось убрать фон: ${error.message}`
      : "Не удалось удалить выбранный фон.");
  }
});

document.querySelector("#reset-theme-customization").addEventListener("click", async () => {
  const theme = document.body.dataset.theme;
  try {
    const background = await readCustomBackground(theme);
    if (document.body.dataset.theme !== theme) return;
    if (background) {
      const themeName = themeButtons.find((button) => button.dataset.themeChoice === theme)?.textContent.trim() || theme;
      themeResetMessage.textContent = `Будут сброшены цвета и прозрачность темы «${themeName}», а её пользовательский фон будет удалён.`;
      pendingThemeReset = theme;
      themeResetDialog.showModal();
      return;
    }
    await resetThemeCustomization(theme, false);
  } catch (error) {
    setStatus(error instanceof Error
      ? `Не удалось проверить фон темы: ${error.message}`
      : "Не удалось проверить пользовательский фон.");
  }
});

confirmThemeResetButton.addEventListener("click", async () => {
  if (!pendingThemeReset) return;
  const theme = pendingThemeReset;
  confirmThemeResetButton.disabled = true;
  cancelThemeResetButton.disabled = true;
  await resetThemeCustomization(theme, true);
  themeResetDialog.close();
  confirmThemeResetButton.disabled = false;
  cancelThemeResetButton.disabled = false;
});

cancelThemeResetButton.addEventListener("click", () => themeResetDialog.close());
themeResetDialog.addEventListener("close", () => {
  pendingThemeReset = null;
});

openFolderButton.addEventListener("click", () => openAudioPicker("folder"));
backToAlbumsButton.addEventListener("click", () => setCurrentView("albums"));

const compactModeButton = document.querySelector("[data-window-control='compact']");
function setCompactMode(enabled) {
  document.body.classList.toggle("compact-mode", enabled);
  compactModeButton.textContent = enabled ? "⤢" : "▱";
  compactModeButton.setAttribute("aria-label", enabled ? "Обычный режим" : "Компактный режим");
  compactModeButton.title = enabled ? "Обычный режим" : "Компактный режим";
}

document.querySelectorAll("[data-window-control]").forEach((button) => {
  button.addEventListener("click", () => {
    if (button.dataset.windowControl === "compact" && !webviewBridge) {
      setCompactMode(!document.body.classList.contains("compact-mode"));
      return;
    }
    webviewBridge?.postMessage(`window:${button.dataset.windowControl}`);
  });
});

if (webviewBridge) {
  document.querySelector(".topbar").addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || !(event.target instanceof Element) ||
        event.target.closest("button, a, input, select, label")) return;
    webviewBridge.postMessage("window:drag");
  });
  webviewBridge.addEventListener("message", (event) => {
    if (handlePersistentLibraryResponse(event.data)) return;
    const maximizeButton = document.querySelector("[data-window-control='maximize']");
    if (event.data === "window:maximized") maximizeButton.textContent = "❐";
    if (event.data === "window:normal") maximizeButton.textContent = "□";
    if (event.data === "window:compact:on") setCompactMode(true);
    if (event.data === "window:compact:off") setCompactMode(false);
  });
}

audio.volume = Number(volumeControl.value);
restoreTheme();
loadCustomBackground(document.body.dataset.theme);
restoreAudioSettings();
restoreFavorites();
restoreUserPlaylists();
setEqualizerEnabled(isEqualizerEnabled());
updateAudioControlLabels();
if (webviewBridge) {
  void restorePersistentLibrary();
} else {
  libraryReady = true;
  renderPlaylist();
}
