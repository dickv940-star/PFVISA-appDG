(() => {
  "use strict";
  const photoCanvas = document.getElementById("preview-canvas");
  const previewPanel = document.querySelector(".preview-panel");
  const editorWorkspace = document.querySelector(".workspace");
  const introSection = document.querySelector(".intro");
  const pageRoot = document.querySelector("main.page");
  const cropActions = document.querySelector(".crop-actions");
  if (!photoCanvas || !previewPanel || !editorWorkspace || !pageRoot || !cropActions) return;

  const DPI = 600;
  const SHEET_W_MM = 100;
  const SHEET_H_MM = 150;
  const MM_TO_PX = DPI / 25.4;
  const sheetCanvas = document.createElement("canvas");
  sheetCanvas.width = Math.round(SHEET_W_MM * MM_TO_PX);
  sheetCanvas.height = Math.round(SHEET_H_MM * MM_TO_PX);

  const panel = document.createElement("section");
  panel.className = "print-collage-panel";
  panel.innerHTML = `
    <div class="print-collage-heading"><span class="step">04</span><div><h2>Studio Cetak Foto</h2><p>Atur ukuran, jumlah salinan, dan tata letak foto pada kertas 10 × 15 cm, lalu cetak langsung dari browser.</p></div></div>
    <section class="print-crop-section" aria-label="Penyesuaian crop khusus cetak">
      <div class="print-crop-heading"><div><h3>Foto untuk dicetak</h3><p>Secara default memakai hasil crop dari Editor. Crop ulang hanya jika ingin mengubah komposisi khusus cetak.</p></div><span id="print-crop-state">Menggunakan crop Editor</span></div>
      <button type="button" class="button button-secondary" id="print-recrop-toggle">Crop Ulang Foto</button>
      <div id="print-recrop-tools" hidden>
        <section class="print-recrop-size-panel" aria-label="Pengaturan ukuran foto untuk kanvas cetak">
          <h4>Ukuran pada kanvas cetak</h4>
          <p>Pilih satu atau dua ukuran foto sekaligus, atur dimensi khusus dan jumlah salinan. Semua ukuran akan disusun pada satu lembar 10 × 15 cm.</p>
          <div id="print-recrop-size-controls" class="print-recrop-size-grid"></div>
        </section>
        <div class="print-recrop-preview"><canvas id="print-recrop-preview" aria-label="Pratinjau crop ulang untuk cetak"></canvas></div>
        <label for="print-recrop-zoom">Zoom crop <output id="print-recrop-zoom-value">100%</output></label>
        <input id="print-recrop-zoom" type="range" min="1" max="2.5" value="1" step="0.05">
        <p>Geser foto pada pratinjau untuk mengatur posisi. Hasil ini hanya digunakan di halaman cetak dan tidak mengubah crop di Editor.</p>
        <div class="print-recrop-actions">
          <button type="button" class="button button-secondary" id="print-recrop-reset">Reset crop</button>
          <button type="button" class="button button-primary" id="print-recrop-apply">Terapkan Crop Cetak</button>
          <button type="button" class="button button-secondary" id="print-recrop-cancel">Batal</button>
        </div>
      </div>
    </section>
    <div class="print-collage-controls">
      <div class="print-rotate-group">
        <strong>Rotasi Foto A</strong>
        <div><button type="button" class="button button-secondary" id="print-rotate-left-a" aria-label="Putar Foto A 90 derajat ke kiri">↶ 90°</button><button type="button" class="button button-secondary" id="print-rotate-right-a" aria-label="Putar Foto A 90 derajat ke kanan">↷ 90°</button><button type="button" class="button button-secondary" id="print-rotate-reset-a">Reset</button></div>
        <output id="print-rotate-value-a">0°</output>
      </div>
      <label for="print-size-mode">Mode ukuran foto</label>
      <select id="print-size-mode"><option value="mixed" selected>Dua ukuran</option><option value="single">Satu ukuran saja</option></select>
      <label for="print-size-a">Ukuran foto A</label>
      <select id="print-size-a"><option value="editor" selected>Ikuti ukuran Editor</option><option value="2x3">2 × 3 cm</option><option value="3x4">3 × 4 cm</option><option value="4x6">4 × 6 cm</option><option value="custom">Ukuran bebas</option></select>
      <label for="print-count-a">Jumlah foto A</label><input id="print-count-a" type="number" min="0" max="30" value="4">
      <div class="print-rotate-group" id="print-rotate-group-b">
        <strong>Rotasi Foto B</strong>
        <div><button type="button" class="button button-secondary" id="print-rotate-left-b" aria-label="Putar Foto B 90 derajat ke kiri">↶ 90°</button><button type="button" class="button button-secondary" id="print-rotate-right-b" aria-label="Putar Foto B 90 derajat ke kanan">↷ 90°</button><button type="button" class="button button-secondary" id="print-rotate-reset-b">Reset</button></div>
        <output id="print-rotate-value-b">0°</output>
      </div>
      <div class="print-custom-size" id="print-custom-a" hidden><label>Lebar A (mm)<input id="print-width-a" type="number" min="5" max="100" value="30"></label><label>Tinggi A (mm)<input id="print-height-a" type="number" min="5" max="100" value="40"></label></div>
      <label for="print-size-b">Ukuran foto B</label>
      <select id="print-size-b"><option value="editor" selected>Ikuti ukuran Editor</option><option value="2x3">2 × 3 cm</option><option value="3x4">3 × 4 cm</option><option value="4x6">4 × 6 cm</option><option value="custom">Ukuran bebas</option></select>
      <label for="print-count-b">Jumlah foto B</label><input id="print-count-b" type="number" min="0" max="30" value="2">
      <div class="print-custom-size" id="print-custom-b" hidden><label>Lebar B (mm)<input id="print-width-b" type="number" min="5" max="100" value="40"></label><label>Tinggi B (mm)<input id="print-height-b" type="number" min="5" max="100" value="60"></label></div>
      <label for="print-margin">Margin kertas</label>
      <select id="print-margin"><option value="2">2 mm</option><option value="3" selected>3 mm</option><option value="5">5 mm</option></select>
      <label for="print-gap">Jarak antar foto</label>
      <select id="print-gap"><option value="1">1 mm</option><option value="2" selected>2 mm</option><option value="3">3 mm</option></select>
      <label for="print-paper">Jenis kertas Epson</label>
      <select id="print-paper"><option value="glossy" selected>Glossy / mengkilap</option><option value="matte">Matte / doff</option></select>
      <label for="print-stroke-enabled">Stroke / garis tepi</label>
      <label class="print-check-control"><input id="print-stroke-enabled" type="checkbox"> Aktifkan stroke</label>
      <label for="print-stroke-color">Warna stroke</label>
      <input id="print-stroke-color" type="color" value="#222222" aria-label="Warna stroke foto">
      <label for="print-stroke-width">Ketebalan stroke <output id="print-stroke-width-value">0.3 mm</output></label>
      <input id="print-stroke-width" type="range" min="0.1" max="2" value="0.3" step="0.1">
      <label for="print-sharpen">Ketajaman <output id="print-sharpen-value">20%</output></label>
      <input id="print-sharpen" type="range" min="0" max="80" value="20" step="5">
      <label for="print-brightness">Kecerahan <output id="print-brightness-value">100%</output></label>
      <input id="print-brightness" type="range" min="80" max="120" value="100" step="1">
      <label for="print-contrast">Kontras <output id="print-contrast-value">100%</output></label>
      <input id="print-contrast" type="range" min="80" max="120" value="100" step="1">
      <label for="print-saturation">Saturasi <output id="print-saturation-value">100%</output></label>
      <input id="print-saturation" type="range" min="70" max="130" value="100" step="1">
      <label for="print-red-balance">Keseimbangan merah <output id="print-red-balance-value">0</output></label>
      <input id="print-red-balance" type="range" min="-20" max="20" value="0" step="1">
      <label for="print-green-balance">Keseimbangan hijau <output id="print-green-balance-value">0</output></label>
      <input id="print-green-balance" type="range" min="-20" max="20" value="0" step="1">
      <label for="print-blue-balance">Keseimbangan biru <output id="print-blue-balance-value">0</output></label>
      <input id="print-blue-balance" type="range" min="-20" max="20" value="0" step="1">
      <button type="button" class="button button-secondary" id="print-color-reset">Reset warna</button>
    </div>
    <div class="print-sheet-stage"><canvas id="print-sheet-preview" aria-label="Pratinjau kolase cetak 10 x 15 cm"></canvas></div>
    <p id="print-layout-info" class="print-layout-info">Unggah dan crop foto untuk membuat kolase.</p>
    <p class="print-instructions">Tip: klik atau sentuh salah satu foto pada kanvas, lalu seret untuk memindahkan posisinya. Ukuran foto dan ukuran kertas 10 × 15 cm tetap.</p>
    <p id="print-paper-guide" class="print-instructions">Epson: pilih ukuran kertas 10 × 15 cm (4 × 6 inci), jenis media Glossy Photo Paper yang paling sesuai dengan kertas glossy Anda, kualitas High/Best Photo, orientasi potret, dan skala 100% / Actual size. Matikan “Fit to page”. Nama opsi media dapat berbeda menurut model Epson dan merek kertas.</p>
    <div class="print-collage-actions">
      <button type="button" class="button button-primary" id="print-now" disabled><span aria-hidden="true">🖨</span> Print Foto 10 × 15 cm</button>
    </div>`;
  const printPage = document.createElement("section");
  printPage.className = "print-page";
  printPage.id = "print-page";
  printPage.hidden = true;
  printPage.setAttribute("aria-label", "Halaman pengaturan dan cetak foto");
  const pageNav = document.createElement("div");
  pageNav.className = "print-page-nav";
  pageNav.innerHTML = '<button type="button" class="button button-secondary" id="print-back-editor">← Kembali ke editor</button><div class="print-step-indicator"><span class="done">01 · Crop foto</span><span class="active">02 · Atur & cetak</span></div>';
  printPage.appendChild(pageNav);
  printPage.appendChild(panel);
  editorWorkspace.insertAdjacentElement("afterend", printPage);

  const continueButton = document.createElement("button");
  continueButton.type = "button";
  continueButton.id = "open-print-page";
  continueButton.className = "button button-primary";
  continueButton.textContent = "Lanjut ke halaman cetak 10 × 15 cm →";
  continueButton.disabled = true;
  cropActions.appendChild(continueButton);

  const navStyle = document.createElement("style");
  navStyle.textContent = `
    .print-page{margin-top:24px}
    .print-page-nav{display:flex;align-items:center;justify-content:space-between;gap:14px;margin-bottom:16px}
    .print-step-indicator{display:flex;gap:8px;flex-wrap:wrap;font-size:11px;font-weight:750}
    .print-step-indicator span{padding:8px 11px;border-radius:999px;background:#edf2f4;color:#617587}
    .print-step-indicator .done{background:#e3f5ed;color:#08745f}
    .print-step-indicator .active{background:#e5f2ef;color:#176b62}
    #open-print-page{width:100%;margin-top:4px}
    .print-crop-section{margin:0 0 20px;padding:16px;border:1px solid #d8e7e4;border-radius:14px;background:#f7fbfa}
    .print-crop-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:12px}
    .print-crop-heading h3{margin:0;color:#183b46;font-size:14px}
    .print-crop-heading p{margin:4px 0 0;color:#627587;font-size:11px;line-height:1.55}
    #print-crop-state{flex:0 0 auto;padding:6px 9px;border-radius:999px;background:#e1f3ec;color:#08745f;font-size:10px;font-weight:800}
    #print-recrop-toggle{width:100%}
    #print-recrop-tools{margin-top:14px}
    .print-recrop-size-panel{margin:0 0 14px;padding:14px;border:1px solid #d8e7e4;border-radius:12px;background:#fff}
    .print-recrop-size-panel h4{margin:0;color:#183b46;font-size:13px}
    .print-recrop-size-panel>p{margin:4px 0 12px;color:#627587;font-size:11px;line-height:1.55}
    .print-recrop-size-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;align-items:end}
    .print-recrop-size-grid>label{display:block;margin:0;color:#39475a;font-size:11px;font-weight:750}
    .print-recrop-size-grid>select,.print-recrop-size-grid>input{width:100%;min-width:0;min-height:40px;margin-top:5px;padding:0 9px;border:1px solid #d4e1e3;border-radius:9px;background:#fff;color:#142a3b;font:inherit;font-size:12px}
    .print-recrop-size-grid .print-custom-size{grid-column:1/-1;display:flex;gap:9px;margin:0}
    .print-recrop-size-grid .print-custom-size[hidden]{display:none}
    .print-recrop-size-grid .print-custom-size label{flex:1;min-width:0;font-size:11px}
    .print-recrop-size-grid .print-custom-size input{width:100%;min-height:40px;margin-top:5px;padding:0 9px;border:1px solid #d4e1e3;border-radius:9px;font:inherit;font-size:12px}
    .print-recrop-preview{display:grid;place-items:center;max-height:360px;overflow:hidden;padding:14px;border-radius:12px;background:#eaf0f0}
    #print-recrop-preview{display:block;max-width:min(100%,260px);max-height:330px;width:auto;height:auto;aspect-ratio:3/4;touch-action:none;cursor:grab;background:#fff;box-shadow:0 8px 22px rgba(16,38,59,.16)}
    #print-recrop-preview:active{cursor:grabbing}
    #print-recrop-tools>label{display:flex;justify-content:space-between;margin:12px 0 6px;font-size:12px;font-weight:750}
    #print-recrop-zoom{width:100%;accent-color:#176b62}
    #print-recrop-tools>p{margin:8px 0;color:#627587;font-size:11px;line-height:1.6}
    .print-recrop-actions{display:flex;gap:8px;flex-wrap:wrap}
    .print-recrop-actions .button{flex:1;min-width:130px}
    @media(max-width:520px){.print-page-nav{align-items:flex-start;flex-direction:column}}
  `;
  document.head.appendChild(navStyle);

  function showPrintPage() {
    // The explicit navigation action captures the latest editor state now;
    // cancel any pending debounced capture to avoid rebuilding the same master twice.
    if (typeof editorCaptureTimer !== "undefined") clearTimeout(editorCaptureTimer);
    if (photoCanvas.hidden || !photoCanvas.width || !photoCanvas.height) {
      const status = document.getElementById("status");
      if (status) status.textContent = "Selesaikan crop foto terlebih dahulu sebelum membuka halaman cetak.";
      return;
    }
    if (!captureEditorCrop()) return;
    // Navigation must not depend on whether the current collage fits.
    // The user needs to reach Print to adjust sizes/counts when it does not.
    drawCollage();
    if (introSection) introSection.hidden = true;
    editorWorkspace.hidden = true;
    printPage.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function showEditorPage() {
    printPage.hidden = true;
    editorWorkspace.hidden = false;
    if (introSection) introSection.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function syncContinueAvailability() {
    const hasEditorPhoto = !photoCanvas.hidden && photoCanvas.width > 1 && photoCanvas.height > 1;
    // This button is a navigation control, not a collage-fit validation control.
    continueButton.disabled = !hasEditorPhoto;
    continueButton.setAttribute("aria-disabled", String(!hasEditorPhoto));
  }
  continueButton.addEventListener("click", (event) => {
    event.preventDefault();
    syncContinueAvailability();
    if (continueButton.disabled) {
      const status = document.getElementById("status");
      if (status) status.textContent = "Unggah foto dan selesaikan crop terlebih dahulu.";
      return;
    }
    showPrintPage();
  });
  pageNav.querySelector("#print-back-editor").addEventListener("click", showEditorPage);

  const style = document.createElement("style");
  style.textContent = `
    .print-collage-panel{grid-column:1/-1;margin-top:2px;padding:26px;background:#fff;border:1px solid #dce7e8;border-radius:22px;box-shadow:0 12px 34px rgba(18,48,63,.055)}
    .print-collage-heading{display:flex;align-items:flex-start;gap:12px;margin-bottom:18px}.print-collage-heading h2{margin:0;font-size:17px;color:#142f40}.print-collage-heading p{margin:4px 0 0;color:#627587;font-size:12px}
    .print-collage-controls{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:9px;align-items:center;margin-bottom:16px}
    .print-custom-size{grid-column:span 3;display:flex;gap:8px}.print-custom-size[hidden]{display:none}.print-custom-size label{flex:1}.print-custom-size input{display:block;width:100%;margin-top:5px}
    .print-rotate-group{grid-column:span 3;display:grid;gap:8px;padding:12px;border:1px solid #dce7e8;border-radius:12px;background:#f7fbfa}.print-rotate-group strong{font-size:12px;color:#176b62}.print-rotate-group>div{display:flex;gap:6px;flex-wrap:wrap}.print-rotate-group button{min-height:36px;padding:0 12px;font-size:11px}.print-rotate-group output{font-size:11px;color:#176b62;font-weight:700}
    .print-collage-controls label{font-size:11px;font-weight:700;color:#39475a}.print-collage-controls select,.print-collage-controls input:not([type="range"]){width:100%;min-height:42px;padding:0 10px;border:1px solid #d4e1e3;border-radius:10px;background:#fff;color:#142a3b;font:inherit;font-size:12px}
    .print-collage-controls input[type="range"]{width:100%;accent-color:#177e78;min-height:30px}
    .print-collage-controls output{float:right;color:#14736b;font-variant-numeric:tabular-nums}
    .print-collage-controls .print-check-control{display:flex;align-items:center;gap:8px;min-height:42px;font-size:12px}.print-check-control input{width:17px;height:17px;accent-color:#176b62}.print-collage-controls input[type="color"]{min-height:42px;padding:4px;cursor:pointer}
    .print-sheet-stage{display:grid;place-items:center;padding:18px;background:#edf2f2;border:1px solid #e0e9e9;border-radius:14px}
    #print-sheet-preview{display:block;width:min(100%,320px);height:auto;aspect-ratio:2/3;background:#fff;box-shadow:0 12px 28px rgba(16,38,59,.18);border:1px solid #dce4e4;cursor:grab;touch-action:none;user-select:none}#print-sheet-preview.is-dragging{cursor:grabbing}
    .print-layout-info{margin:12px 0 0;color:#176b62;font-size:12px;font-weight:700;text-align:center}
    .print-instructions{margin:12px 0;padding:12px;border-radius:10px;background:#f3f8f7;color:#536875;font-size:11px;line-height:1.65}
    .print-collage-actions{display:grid;grid-template-columns:minmax(220px,360px);justify-content:center;gap:9px;margin-top:14px}
    @media(max-width:700px){.print-collage-panel{padding:18px}.print-collage-controls{grid-template-columns:1fr 1fr}.print-collage-actions{grid-template-columns:1fr}.print-collage-controls label{align-self:end}}
    @media print{ @page{size:100mm 150mm;margin:0} body *{visibility:hidden!important} #pfvisa-print-root,#pfvisa-print-root *{visibility:visible!important} #pfvisa-print-root{position:fixed;inset:0;width:100mm;height:150mm;margin:0;padding:0} #pfvisa-print-root img{display:block;width:100mm;height:150mm;object-fit:fill} }
  `;
  document.head.appendChild(style);

  const $ = (id) => document.getElementById(id);
  // Reuse the real collage size controls inside the recrop workspace. This
  // keeps one source of truth while making mixed-size sheet setup available
  // exactly where the user adjusts the print crop.
  const recropSizeControls = $("print-recrop-size-controls");
  const collageControls = panel.querySelector(".print-collage-controls");
  [
    'label[for="print-size-mode"]', "#print-size-mode",
    'label[for="print-size-a"]', "#print-size-a",
    'label[for="print-count-a"]', "#print-count-a", "#print-custom-a",
    'label[for="print-size-b"]', "#print-size-b",
    'label[for="print-count-b"]', "#print-count-b", "#print-custom-b"
  ].forEach((selector) => {
    const control = collageControls.querySelector(selector);
    if (control) recropSizeControls.appendChild(control);
  });
  const rotations = { A: 0, B: 0 };
  const sizeMode = $("print-size-mode"), sizeA = $("print-size-a"), sizeB = $("print-size-b");
  const countA = $("print-count-a"), countB = $("print-count-b");
  const marginSelect = $("print-margin");
  const gapSelect = $("print-gap");
  const paperSelect = $("print-paper");
  const brightnessInput = $("print-brightness");
  const contrastInput = $("print-contrast");
  const saturationInput = $("print-saturation");
  const redBalanceInput = $("print-red-balance");
  const greenBalanceInput = $("print-green-balance");
  const blueBalanceInput = $("print-blue-balance");
  const strokeEnabledInput = $("print-stroke-enabled");
  const strokeColorInput = $("print-stroke-color");
  const strokeWidthInput = $("print-stroke-width");
  const paperGuide = $("print-paper-guide");
  const outputCanvas = $("print-sheet-preview");
  const printPhotoCanvas = document.createElement("canvas");
  const committedPrintCanvas = document.createElement("canvas");
  const recropPreview = $("print-recrop-preview");
  const recropTools = $("print-recrop-tools");
  const recropToggle = $("print-recrop-toggle");
  const recropZoom = $("print-recrop-zoom");
  const recropZoomValue = $("print-recrop-zoom-value");
  const recropState = $("print-crop-state");
  const recropBaseCanvas = document.createElement("canvas");
  const recropBaseContext = recropBaseCanvas.getContext("2d");
  const recropPreviewContext = recropPreview.getContext("2d");
  let recropScale = 1, recropPanX = 0, recropPanY = 0, recropDragging = null, recropActive = false;
  let printCropOverride = false;
  let printSizeOverride = false;
  let recropSizeSnapshot = null;
  const outputContext = outputCanvas.getContext("2d");
  const info = $("print-layout-info");
  const printButton = $("print-now");
  outputCanvas.width = sheetCanvas.width;
  outputCanvas.height = sheetCanvas.height;
  const manualPositions = new Map();
  let editorCropSnapshot = null;
  const sharpenCache = new Map();
  const sharpenInput = $("print-sharpen");
  let activeDrag = null;

  function captureEditorCrop() {
    if (photoCanvas.hidden || !photoCanvas.width || !photoCanvas.height) return false;
    // The source pixels changed, so cached rotated/sharpened canvases are stale.
    sharpenCache.clear();
    editorCropSnapshot = typeof window.PFVISA_getEditorCropState === "function"
      ? window.PFVISA_getEditorCropState() : null;
    const editorDimensions = typeof window.PFVISA_getPhotoDimensions === "function"
      ? window.PFVISA_getPhotoDimensions() : null;
    const masterWidth = editorDimensions ? Math.round(editorDimensions.widthMm / 25.4 * DPI) : photoCanvas.width;
    const masterHeight = editorDimensions ? Math.round(editorDimensions.heightMm / 25.4 * DPI) : photoCanvas.height;
    const highResolutionCrop = typeof window.PFVISA_renderEditorCrop === "function"
      ? window.PFVISA_renderEditorCrop(masterWidth, masterHeight) : null;
    printPhotoCanvas.width = highResolutionCrop ? highResolutionCrop.width : photoCanvas.width;
    printPhotoCanvas.height = highResolutionCrop ? highResolutionCrop.height : photoCanvas.height;
    const printContext = printPhotoCanvas.getContext("2d", { alpha: false });
    printContext.imageSmoothingEnabled = true; printContext.imageSmoothingQuality = "high";
    printContext.drawImage(highResolutionCrop || photoCanvas, 0, 0, printPhotoCanvas.width, printPhotoCanvas.height);
    recropBaseCanvas.width = printPhotoCanvas.width;
    recropBaseCanvas.height = printPhotoCanvas.height;
    recropBaseContext.drawImage(printPhotoCanvas, 0, 0);
    committedPrintCanvas.width = printPhotoCanvas.width;
    committedPrintCanvas.height = printPhotoCanvas.height;
    committedPrintCanvas.getContext("2d", { alpha: false }).drawImage(printPhotoCanvas, 0, 0);
    printCropOverride = false;
    printSizeOverride = false;
    sizeA.value = "editor"; sizeB.value = "editor";
    recropSizeSnapshot = null;
    recropScale = 1; recropPanX = 0; recropPanY = 0;
    recropZoom.value = "1"; recropZoomValue.textContent = "100%";
    recropActive = false; recropTools.hidden = true;
    recropToggle.textContent = "Crop Ulang Foto";
    updateSizeControls();
    recropState.textContent = "Menggunakan crop Editor";
    drawRecropPreview();
    return true;
  }

  function drawRecropPreview() {
    if (!recropBaseCanvas.width || !recropBaseCanvas.height) return;
    sharpenCache.clear();
    const width = recropPreview.width = recropBaseCanvas.width;
    const height = recropPreview.height = recropBaseCanvas.height;
    const context = recropPreviewContext;
    context.fillStyle = "#fff"; context.fillRect(0, 0, width, height);
    const scaledWidth = width * recropScale, scaledHeight = height * recropScale;
    const maxX = Math.max(0, (scaledWidth - width) / 2), maxY = Math.max(0, (scaledHeight - height) / 2);
    const dx = (width - scaledWidth) / 2 + recropPanX * maxX;
    const dy = (height - scaledHeight) / 2 + recropPanY * maxY;
    context.imageSmoothingEnabled = true; context.imageSmoothingQuality = "high";
    context.drawImage(recropBaseCanvas, dx, dy, scaledWidth, scaledHeight);
    recropZoomValue.textContent = Math.round(recropScale * 100) + "%";
    // Live-update the print source while the user adjusts zoom or position.
    printPhotoCanvas.width = width;
    printPhotoCanvas.height = height;
    printPhotoCanvas.getContext("2d", { alpha: false }).drawImage(recropPreview, 0, 0);
    if (!printPage.hidden) drawCollage();
  }

  function applyPrintRecrop() {
    if (!recropBaseCanvas.width || !recropBaseCanvas.height) return;
    printPhotoCanvas.width = recropBaseCanvas.width;
    printPhotoCanvas.height = recropBaseCanvas.height;
    printPhotoCanvas.getContext("2d", { alpha: false }).drawImage(recropPreview, 0, 0);
    committedPrintCanvas.width = printPhotoCanvas.width;
    committedPrintCanvas.height = printPhotoCanvas.height;
    committedPrintCanvas.getContext("2d", { alpha: false }).drawImage(printPhotoCanvas, 0, 0);
    printCropOverride = true;
    printSizeOverride = Boolean(sizeA.value !== "editor" || (sizeMode.value === "mixed" && sizeB.value !== "editor"));
    recropSizeSnapshot = null;
    recropActive = false; recropTools.hidden = true;
    recropToggle.textContent = "Ubah Crop Cetak";
    recropState.textContent = "Crop khusus cetak diterapkan";
    updateSizeControls();
    drawCollage();
  }

  recropToggle.addEventListener("click", () => {
    if (!printPhotoCanvas.width && !captureEditorCrop()) return;
    recropActive = !recropActive; recropTools.hidden = !recropActive;
    if (recropActive) recropSizeSnapshot = {
      mode: sizeMode.value, a: sizeA.value, b: sizeB.value,
      countA: countA.value, countB: countB.value,
      widthA: $("print-width-a").value, heightA: $("print-height-a").value,
      widthB: $("print-width-b").value, heightB: $("print-height-b").value,
      sizeOverride: printSizeOverride
    };
    updateSizeControls();
    if (recropActive) {
      // Start each edit from the currently visible print crop and keep a
      // committed copy so Cancel restores the previous result.
      committedPrintCanvas.width = printPhotoCanvas.width;
      committedPrintCanvas.height = printPhotoCanvas.height;
      committedPrintCanvas.getContext("2d", { alpha: false }).drawImage(printPhotoCanvas, 0, 0);
      recropBaseCanvas.width = printPhotoCanvas.width;
      recropBaseCanvas.height = printPhotoCanvas.height;
      recropBaseContext.drawImage(printPhotoCanvas, 0, 0);
      recropScale = 1; recropPanX = 0; recropPanY = 0; recropZoom.value = "1";
      drawRecropPreview();
    }
  });
  recropZoom.addEventListener("input", () => {
    recropScale = Math.max(1, Math.min(2.5, Number(recropZoom.value) || 1));
    drawRecropPreview();
  });
  $("print-recrop-reset").addEventListener("click", () => {
    recropScale = 1; recropPanX = 0; recropPanY = 0; recropZoom.value = "1";
    drawRecropPreview();
  });
  $("print-recrop-apply").addEventListener("click", applyPrintRecrop);
  $("print-recrop-cancel").addEventListener("click", () => {
    // Restoring the committed source invalidates any sharpened preview variant.
    sharpenCache.clear();
    if (committedPrintCanvas.width) {
      printPhotoCanvas.width = committedPrintCanvas.width;
      printPhotoCanvas.height = committedPrintCanvas.height;
      printPhotoCanvas.getContext("2d", { alpha: false }).drawImage(committedPrintCanvas, 0, 0);
    }
    if (recropSizeSnapshot) {
      sizeMode.value = recropSizeSnapshot.mode;
      sizeA.value = recropSizeSnapshot.a;
      sizeB.value = recropSizeSnapshot.b;
      countA.value = recropSizeSnapshot.countA;
      countB.value = recropSizeSnapshot.countB;
      $("print-width-a").value = recropSizeSnapshot.widthA;
      $("print-height-a").value = recropSizeSnapshot.heightA;
      $("print-width-b").value = recropSizeSnapshot.widthB;
      $("print-height-b").value = recropSizeSnapshot.heightB;
      printSizeOverride = recropSizeSnapshot.sizeOverride;
    }
    recropSizeSnapshot = null;
    recropActive = false; recropTools.hidden = true;
    updateSizeControls();
    drawCollage();
  });
  recropPreview.addEventListener("pointerdown", (event) => {
    if (!recropActive) return;
    recropDragging = { x: event.clientX, y: event.clientY };
    recropPreview.setPointerCapture(event.pointerId); event.preventDefault();
  });
  recropPreview.addEventListener("pointermove", (event) => {
    if (!recropActive || !recropDragging || recropScale <= 1) return;
    const rect = recropPreview.getBoundingClientRect();
    const maxX = Math.max(1, recropPreview.width * (recropScale - 1) / 2);
    const maxY = Math.max(1, recropPreview.height * (recropScale - 1) / 2);
    recropPanX = Math.max(-1, Math.min(1, recropPanX + (event.clientX - recropDragging.x) * recropPreview.width / Math.max(1, rect.width) / maxX));
    recropPanY = Math.max(-1, Math.min(1, recropPanY + (event.clientY - recropDragging.y) * recropPreview.height / Math.max(1, rect.height) / maxY));
    recropDragging = { x: event.clientX, y: event.clientY }; drawRecropPreview();
  });
  const endRecropDrag = () => { recropDragging = null; };
  recropPreview.addEventListener("pointerup", endRecropDrag);
  recropPreview.addEventListener("pointercancel", endRecropDrag);

  function selectedSize(which) {
    const select = which === "A" ? sizeA : sizeB;
    let dimensions;
    if (select.value === "editor" || (!printSizeOverride && !recropActive)) {
      const editorSize = typeof window.PFVISA_getPhotoDimensions === "function"
        ? window.PFVISA_getPhotoDimensions()
        : null;
      dimensions = editorSize && editorSize.widthMm > 0 && editorSize.heightMm > 0
        ? { width: editorSize.widthMm, height: editorSize.heightMm }
        : { width: 35, height: 45 };
    } else if (select.value === "custom") {
      dimensions = {
        width: Math.max(5, Number($(which === "A" ? "print-width-a" : "print-width-b").value) || 30),
        height: Math.max(5, Number($(which === "A" ? "print-height-a" : "print-height-b").value) || 40)
      };
    } else {
      const dims = select.value.split("x").map(Number);
      dimensions = { width: dims[0] * 10, height: dims[1] * 10 };
    }
    return dimensions;
  }
  function selectedCount(which) {
    return Math.max(0, Math.min(30, Math.round(Number((which === "A" ? countA : countB).value) || 0)));
  }
  function photoRects() {
    const margin = Number(marginSelect.value), gap = Number(gapSelect.value);
    const groups = [{ key: "A", size: selectedSize("A"), count: selectedCount("A") }];
    if (sizeMode.value === "mixed") groups.push({ key: "B", size: selectedSize("B"), count: selectedCount("B") });
    const items = [];
    groups.forEach(g => {
      const angle = ((rotations[g.key] % 360) + 360) % 360;
      const swapOrientation = angle === 90 || angle === 270;
      const width = swapOrientation ? g.size.height : g.size.width;
      const height = swapOrientation ? g.size.width : g.size.height;
      for (let i = 0; i < g.count; i++) {
        items.push({ index: items.length, group: g.key, w: width * MM_TO_PX, h: height * MM_TO_PX });
      }
    });
    // A quarter-turn rotates the physical photo frame too: 30x40 becomes
    // 40x30. The paper remains portrait 100x150 mm.
    items.sort((a, b) => (b.h - a.h) || (b.w - a.w));
    const left = margin * MM_TO_PX, right = (SHEET_W_MM - margin) * MM_TO_PX, bottom = (SHEET_H_MM - margin) * MM_TO_PX;
    let x = left, y = left, rowH = 0;
    const result = [];
    for (const item of items) {
      if (item.w > right - left || item.h > bottom - left) return null;
      if (x + item.w > right + .01) { x = left; y += rowH + gap * MM_TO_PX; rowH = 0; }
      if (y + item.h > bottom + .01) return null;
      const saved = manualPositions.get(item.index);
      result.push({ index:item.index, group:item.group, x:saved ? saved.x : x, y:saved ? saved.y : y, w:item.w, h:item.h });
      x += item.w + gap * MM_TO_PX; rowH = Math.max(rowH,item.h);
    }
    return result;
  }
  function getRotatedSource(group) {
    // Print exactly the crop currently visible in the editor preview canvas.
    // Do not switch back to the original uploaded image: that would discard
    // the user's crop position, zoom, and face framing.
    const source = printPhotoCanvas.width ? printPhotoCanvas : photoCanvas;
    const sourceWidth = source.width, sourceHeight = source.height;
    const angle = ((rotations[group] % 360) + 360) % 360;
    const amount = Math.max(0, Math.min(0.8, Number(sharpenInput.value) / 100));
    const cacheKey = group + ":" + angle + ":" + amount;
    if (sharpenCache.has(cacheKey)) return sharpenCache.get(cacheKey);
    let rotated = source;
    const quarterTurn = angle === 90 || angle === 270;
    if (angle) {
      rotated = document.createElement("canvas");
      rotated.width = quarterTurn ? sourceHeight : sourceWidth;
      rotated.height = quarterTurn ? sourceWidth : sourceHeight;
      const rctx = rotated.getContext("2d");
      rctx.imageSmoothingEnabled = true; rctx.imageSmoothingQuality = "high";
      rctx.translate(rotated.width / 2, rotated.height / 2);
      rctx.rotate(angle * Math.PI / 180);
      rctx.drawImage(source, -sourceWidth / 2, -sourceHeight / 2, sourceWidth, sourceHeight);
    }
    let finalImage = rotated;
    if (amount > 0) {
      const sharpened = document.createElement("canvas");
      sharpened.width = rotated.width; sharpened.height = rotated.height;
      const sctx = sharpened.getContext("2d", { willReadFrequently: true });
      sctx.drawImage(rotated, 0, 0);
      const frame = sctx.getImageData(0, 0, sharpened.width, sharpened.height);
      const src = frame.data, out = new Uint8ClampedArray(src);
      const w = sharpened.width, h = sharpened.height;
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
        const i = (y * w + x) * 4;
        for (let c = 0; c < 3; c++) {
          const blur = (src[i - 4 + c] + src[i + 4 + c] + src[i - w * 4 + c] + src[i + w * 4 + c] + src[i + c]) / 5;
          out[i + c] = Math.max(0, Math.min(255, src[i + c] + (src[i + c] - blur) * amount));
        }
      }
      frame.data.set(out); sctx.putImageData(frame, 0, 0); finalImage = sharpened;
    }
    const result = { image: finalImage, width: finalImage.width, height: finalImage.height };
    // Keep only a few processed variants to avoid repeated full-resolution sharpening
    // without retaining an unbounded number of large canvases.
    if (sharpenCache.size >= 4) sharpenCache.clear();
    sharpenCache.set(cacheKey, result);
    return result;
  }
  function drawPhotoCover(ctx, rect, group) {
    const source = getRotatedSource(group);

    // Start with the exact Editor output (never the original upload), then
    // crop only the excess edges needed to fill the selected print ratio.
    // This preserves the user's Editor framing while making 2x3, 3x4, and
    // 4x6 photo frames fully filled at their exact physical dimensions.
    const targetRatio = rect.w / rect.h;
    const sourceRatio = source.width / source.height;
    let sx = 0, sy = 0, sw = source.width, sh = source.height;

    if (sourceRatio > targetRatio) {
      sw = source.height * targetRatio;
      sx = (source.width - sw) / 2;
    } else if (sourceRatio < targetRatio) {
      sh = source.width / targetRatio;
      sy = (source.height - sh) / 2;
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.w, rect.h);
    ctx.clip();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(source.image, sx, sy, sw, sh, rect.x, rect.y, rect.w, rect.h);
    ctx.restore();
  }
  function drawCollage() {
    if (photoCanvas.hidden || !photoCanvas.width || !photoCanvas.height) {
      info.textContent = "Unggah foto dan selesaikan crop terlebih dahulu.";
      printButton.disabled = true; continueButton.disabled = true; return false;
    }
    const ctx = sheetCanvas.getContext("2d", { alpha:false });
    ctx.fillStyle="#fff"; ctx.fillRect(0,0,sheetCanvas.width,sheetCanvas.height);
    const rects=photoRects();
    const total=selectedCount("A")+(sizeMode.value==="mixed"?selectedCount("B"):0);
    if (!rects || !total || rects.length!==total) {
      info.textContent = !total ? "Atur jumlah foto minimal satu." : "Foto tidak muat pada kertas. Pratinjau satu foto ditampilkan; kurangi jumlah foto atau pilih ukuran lebih kecil sebelum mencetak.";
      printButton.disabled = true;
      continueButton.disabled = photoCanvas.hidden || !photoCanvas.width || !photoCanvas.height;

      // Keep the Editor crop visible even when the requested collage cannot
      // fit on the physical sheet. This is a preview-only fallback; printing
      // stays disabled until the exact-size layout is valid.
      ctx.save();
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, sheetCanvas.width, sheetCanvas.height);
      const sample = selectedSize("A");
      const availableW = (SHEET_W_MM - 2 * Number(marginSelect.value)) * MM_TO_PX;
      const availableH = (SHEET_H_MM - 2 * Number(marginSelect.value)) * MM_TO_PX;
      const scale = Math.min(
        1,
        availableW / (sample.width * MM_TO_PX),
        availableH / (sample.height * MM_TO_PX)
      );
      const sampleW = sample.width * MM_TO_PX * scale;
      const sampleH = sample.height * MM_TO_PX * scale;
      drawPhotoCover(ctx, {
        x: (sheetCanvas.width - sampleW) / 2,
        y: (sheetCanvas.height - sampleH) / 2,
        w: sampleW,
        h: sampleH
      }, "A");
      ctx.restore();
      outputContext.clearRect(0, 0, outputCanvas.width, outputCanvas.height);
      outputContext.drawImage(sheetCanvas, 0, 0);
      return false;
    }
    ctx.filter="brightness("+brightnessInput.value+"%) contrast("+contrastInput.value+"%) saturate("+saturationInput.value+"%)";
    rects.forEach(rect=>{
      drawPhotoCover(ctx,rect,rect.group);
      if(strokeEnabledInput.checked){ctx.save();ctx.strokeStyle=strokeColorInput.value;ctx.lineWidth=Number(strokeWidthInput.value)*MM_TO_PX;const inset=ctx.lineWidth/2;ctx.strokeRect(rect.x+inset,rect.y+inset,rect.w-ctx.lineWidth,rect.h-ctx.lineWidth);ctx.restore();}
    });
    ctx.filter="none";
    const ro=Number(redBalanceInput.value)*1.5, go=Number(greenBalanceInput.value)*1.5, bo=Number(blueBalanceInput.value)*1.5;
    // Pixel readback and a full 600-DPI loop are costly; skip them at neutral RGB.
    if (ro || go || bo) {
      const pixels=ctx.getImageData(0,0,sheetCanvas.width,sheetCanvas.height), data=pixels.data;
      for(let p=0;p<data.length;p+=4){
        data[p]=Math.max(0,Math.min(255,data[p]+ro));
        data[p+1]=Math.max(0,Math.min(255,data[p+1]+go));
        data[p+2]=Math.max(0,Math.min(255,data[p+2]+bo));
      }
      ctx.putImageData(pixels,0,0);
    }
    outputContext.clearRect(0,0,outputCanvas.width,outputCanvas.height);outputContext.drawImage(sheetCanvas,0,0);
    info.textContent=SHEET_W_MM+" × "+SHEET_H_MM+" mm · A: "+selectedCount("A")+" foto "+selectedSize("A").width+" × "+selectedSize("A").height+" mm"+(sizeMode.value==="mixed"?" · B: "+selectedCount("B")+" foto "+selectedSize("B").width+" × "+selectedSize("B").height+" mm":"");
    $("print-sharpen-value").textContent=sharpenInput.value+"%";
    $("print-brightness-value").textContent=brightnessInput.value+"%";$("print-contrast-value").textContent=contrastInput.value+"%";$("print-saturation-value").textContent=saturationInput.value+"%";
    $("print-red-balance-value").textContent=redBalanceInput.value;$("print-green-balance-value").textContent=greenBalanceInput.value;$("print-blue-balance-value").textContent=blueBalanceInput.value;
    $("print-stroke-width-value").textContent=Number(strokeWidthInput.value).toFixed(1)+" mm";
    printButton.disabled=false;continueButton.disabled=false;return true;
  }

  // Drag preview uses a small display-resolution canvas. The 600-DPI master
  // is rebuilt only after the pointer is released, never on every pointermove.
  const dragPreviewCanvas = document.createElement("canvas");
  dragPreviewCanvas.width = 400;
  dragPreviewCanvas.height = 600;
  const dragPreviewContext = dragPreviewCanvas.getContext("2d", { alpha: false });
  let dragFrame = 0;
  let pendingDragPoint = null;

  function drawDragPreview() {
    dragFrame = 0;
    if (!activeDrag || !pendingDragPoint) return;
    const point = pendingDragPoint;
    pendingDragPoint = null;
    const rects = photoRects();
    const rect = rects.find((item) => item.index === activeDrag.index);
    if (!rect) return;
    const x = Math.max(0, Math.min(outputCanvas.width - rect.w, point.x - activeDrag.offsetX));
    const y = Math.max(0, Math.min(outputCanvas.height - rect.h, point.y - activeDrag.offsetY));
    manualPositions.set(activeDrag.index, { x, y });

    const sx = dragPreviewCanvas.width / sheetCanvas.width;
    const sy = dragPreviewCanvas.height / sheetCanvas.height;
    const ctx = dragPreviewContext;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, dragPreviewCanvas.width, dragPreviewCanvas.height);
    ctx.filter = "brightness(" + brightnessInput.value + "%) contrast(" + contrastInput.value + "%) saturate(" + saturationInput.value + "%)";
    rects.forEach((item) => {
      const previewRect = { x: item.x * sx, y: item.y * sy, w: item.w * sx, h: item.h * sy };
      drawPhotoCover(ctx, previewRect, item.group);
      if (strokeEnabledInput.checked) {
        ctx.save();
        ctx.strokeStyle = strokeColorInput.value;
        ctx.lineWidth = Math.max(0.5, Number(strokeWidthInput.value) * MM_TO_PX * sx);
        const inset = ctx.lineWidth / 2;
        ctx.strokeRect(previewRect.x + inset, previewRect.y + inset, previewRect.w - ctx.lineWidth, previewRect.h - ctx.lineWidth);
        ctx.restore();
      }
    });
    ctx.filter = "none";
    const pixels = ctx.getImageData(0, 0, dragPreviewCanvas.width, dragPreviewCanvas.height);
    const data = pixels.data;
    const ro = Number(redBalanceInput.value) * 1.5;
    const go = Number(greenBalanceInput.value) * 1.5;
    const bo = Number(blueBalanceInput.value) * 1.5;
    if (ro || go || bo) {
      for (let p = 0; p < data.length; p += 4) {
        data[p] = Math.max(0, Math.min(255, data[p] + ro));
        data[p + 1] = Math.max(0, Math.min(255, data[p + 1] + go));
        data[p + 2] = Math.max(0, Math.min(255, data[p + 2] + bo));
      }
      ctx.putImageData(pixels, 0, 0);
    }
    outputContext.clearRect(0, 0, outputCanvas.width, outputCanvas.height);
    outputContext.drawImage(dragPreviewCanvas, 0, 0, outputCanvas.width, outputCanvas.height);
  }

  function canvasPoint(event) {
    const rect = outputCanvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (outputCanvas.width / rect.width),
      y: (event.clientY - rect.top) * (outputCanvas.height / rect.height)
    };
  }


  outputCanvas.addEventListener("pointerdown", (event) => {
    if (printButton.disabled) return;
    const point = canvasPoint(event);
    const hit = photoRects().slice().reverse().find((rect) =>
      point.x >= rect.x && point.x <= rect.x + rect.w &&
      point.y >= rect.y && point.y <= rect.y + rect.h
    );
    if (!hit) return;
    activeDrag = { index: hit.index, offsetX: point.x - hit.x, offsetY: point.y - hit.y };
    outputCanvas.setPointerCapture(event.pointerId);
    outputCanvas.classList.add("is-dragging");
    event.preventDefault();
  });

  outputCanvas.addEventListener("pointermove", (event) => {
    if (!activeDrag) return;
    pendingDragPoint = canvasPoint(event);
    if (!dragFrame) dragFrame = requestAnimationFrame(drawDragPreview);
    event.preventDefault();
  });

  function finishCanvasDrag() {
    if (!activeDrag) return;
    if (dragFrame) cancelAnimationFrame(dragFrame);
    dragFrame = 0;
    if (pendingDragPoint) drawDragPreview();
    pendingDragPoint = null;
    activeDrag = null;
    outputCanvas.classList.remove("is-dragging");
    // Restore the full-resolution 600-DPI composition after interaction.
    drawCollage();
  }
  outputCanvas.addEventListener("pointerup", finishCanvasDrag);
  outputCanvas.addEventListener("pointercancel", finishCanvasDrag);
  outputCanvas.addEventListener("lostpointercapture", finishCanvasDrag);

  function printSheet() {
    if (!drawCollage()) return;
    const popup = window.open("", "_blank");
    if (!popup) {
      info.textContent = "Popup diblokir browser. Izinkan popup untuk situs ini lalu tekan Cetak kembali.";
      return;
    }
    popup.document.open();
    popup.document.write('<!doctype html><html><head><meta charset="utf-8"><title>PFVISA Print</title><style>@page{size:' + SHEET_W_MM + 'mm ' + SHEET_H_MM + 'mm;margin:0}html,body{margin:0;padding:0;width:' + SHEET_W_MM + 'mm;height:' + SHEET_H_MM + 'mm;background:#fff}img{display:block;width:' + SHEET_W_MM + 'mm;height:' + SHEET_H_MM + 'mm}</style></head><body><p>Menyiapkan master PNG 600 DPI…</p></body></html>');
    popup.document.close();
    sheetCanvas.toBlob((blob) => {
      if (!blob) { popup.document.body.textContent = "Gagal membuat master PNG. Silakan coba lagi."; return; }
      const imageUrl = URL.createObjectURL(blob);
      popup.document.body.innerHTML = "";
      const image = popup.document.createElement("img");
      image.alt = "Kolase foto cetak 600 DPI";
      image.onload = () => {
        popup.focus(); setTimeout(() => popup.print(), 250);
        setTimeout(() => URL.revokeObjectURL(imageUrl), 60000);
      };
      image.onerror = () => {
        popup.document.body.textContent = "Gagal memuat master PNG untuk cetak.";
        URL.revokeObjectURL(imageUrl);
      };
      image.src = imageUrl; popup.document.body.appendChild(image);
    }, "image/png");
  }

  function updateRotation(group, delta) {
    rotations[group] = (rotations[group] + delta + 360) % 360;
    $("print-rotate-value-" + group.toLowerCase()).textContent = rotations[group] + "°";
    manualPositions.clear();
    drawCollage();
  }
  ["A", "B"].forEach(group => {
    $("print-rotate-left-" + group.toLowerCase()).addEventListener("click", () => updateRotation(group, -90));
    $("print-rotate-right-" + group.toLowerCase()).addEventListener("click", () => updateRotation(group, 90));
    $("print-rotate-reset-" + group.toLowerCase()).addEventListener("click", () => {
      rotations[group] = 0;
      $("print-rotate-value-" + group.toLowerCase()).textContent = "0°";
      manualPositions.clear();
      drawCollage();
    });
  });
  function updateSizeControls(){
    $("print-custom-a").hidden=sizeA.value!=="custom";
    $("print-custom-b").hidden=sizeMode.value!=="mixed"||sizeB.value!=="custom";
    const allowPrintSizeOverride = printCropOverride || recropActive;
    sizeA.disabled = !allowPrintSizeOverride;
    sizeB.disabled = sizeMode.value!=="mixed" || !allowPrintSizeOverride;
    countB.disabled=sizeMode.value!=="mixed";$("print-rotate-group-b").hidden=sizeMode.value!=="mixed";
    manualPositions.clear();drawCollage();
  }
  [sizeMode,sizeA,sizeB].forEach(el=>el.addEventListener("change",updateSizeControls));
  [countA,countB,$("print-width-a"),$("print-height-a"),$("print-width-b"),$("print-height-b")].forEach(el=>el.addEventListener("input",()=>{manualPositions.clear();scheduleCollageDraw();}));
  [marginSelect,gapSelect,sharpenInput,brightnessInput,contrastInput,saturationInput,redBalanceInput,greenBalanceInput,blueBalanceInput,strokeEnabledInput,strokeColorInput,strokeWidthInput].forEach(el=>el.addEventListener("input",scheduleCollageDraw));
  updateSizeControls();
  [strokeEnabledInput, strokeColorInput].forEach((el) => el.addEventListener("change", scheduleCollageDraw));
  [marginSelect, gapSelect].forEach((el) => el.addEventListener("change", scheduleCollageDraw));
  paperSelect.addEventListener("change", () => {
    paperGuide.textContent = paperSelect.value === "glossy"
      ? "Epson Glossy: pilih media Glossy Photo Paper / Premium Glossy Photo Paper sesuai jenis kertas yang benar-benar dipakai. Coba kualitas High/Best Photo dan koreksi warna driver standar terlebih dahulu."
      : "Epson Matte/Doff: pilih media Matte Paper / Photo Quality Ink Jet Paper yang paling sesuai dengan kertas doff Anda. Hasil doff biasanya tampak kurang mengilap; jangan menaikkan saturasi atau kecerahan berlebihan.";
    drawCollage();
  });
  $("print-color-reset").addEventListener("click", () => {
    brightnessInput.value = "100";
    contrastInput.value = "100";
    saturationInput.value = "100";
    redBalanceInput.value = "0";
    greenBalanceInput.value = "0";
    blueBalanceInput.value = "0";
    strokeEnabledInput.checked = false;
    strokeColorInput.value = "#222222";
    strokeWidthInput.value = "0.3";
    drawCollage();
  });
  printButton.addEventListener("click", printSheet);
  // Editor pointer movement can emit many preview updates per second. Building
  // a full 600-DPI master for every pointer event blocks the UI, so coalesce
  // updates and capture only after the user pauses briefly.
  let editorCaptureTimer = 0;
  let collageTimer = 0;
  function scheduleCollageDraw() {
    // Coalesce rapid slider/input events before rebuilding the 600-DPI sheet.
    clearTimeout(collageTimer);
    collageTimer = setTimeout(() => requestAnimationFrame(drawCollage), 90);
  }
  photoCanvas.addEventListener("pfvisa:editor-crop-updated", () => {
    syncContinueAvailability();
    clearTimeout(editorCaptureTimer);
    editorCaptureTimer = setTimeout(() => {
      // Any completed editor crop supersedes a print-only crop override.
      if (!captureEditorCrop()) return;
      syncContinueAvailability();
      if (!printPage.hidden) scheduleCollageDraw();
    }, 120);
  });
  // Editor crop changes are captured by the debounced canvas event above.
  document.addEventListener("change", (event) => {
    if (event.target.matches("#size-preset,#custom-width,#custom-height,#country-select,#document-select,#dpi")) scheduleCollageDraw();
  });
  document.addEventListener("input", (event) => {
    if (event.target.matches("#crop-zoom,#custom-width,#custom-height")) scheduleCollageDraw();
  });
  const observer = new MutationObserver(() => {
    if (photoCanvas.hidden || !photoCanvas.width || !photoCanvas.height) {
      continueButton.disabled = true;
      printButton.disabled = true;
      if (!printPage.hidden) showEditorPage();
    } else {
      syncContinueAvailability();
      scheduleCollageDraw();
    }
  });
  observer.observe(photoCanvas, { attributes: true, attributeFilter: ["width", "height", "hidden"] });
  const initial = outputContext;
  initial.fillStyle = "#fff";
  initial.fillRect(0, 0, outputCanvas.width, outputCanvas.height);
  syncContinueAvailability();
  drawCollage();
})();