/**
 * Shared styles for 3.1cm-height Shelf Price Tags.
 * Exported as a CSS string so preview, html2canvas PDF, and isolated A4 iframe Print stay 100% consistent.
 *
 * Canvas scale on .print-preview-page (840px × 1188px): 4px = 1mm -> 3.1cm = 124px.
 * Native print scale (@media print on 210mm × 297mm A4): exact physical cm / mm units.
 */
export const SHELF_TAG_CSS = `
  .shelf-tag-sheet {
    display: flex;
    flex-direction: column;
    flex: 1;
    height: 100%;
    min-height: 100%;
    font-family: 'Inter', 'Battambang', 'Khmer OS Battambang', system-ui, sans-serif;
  }

  .shelf-tag-sheet-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 7px;
    margin-bottom: 8px;
    border-bottom: 1.5px solid #e2e8f0;
  }

  .shelf-tag-sheet-brand {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .shelf-tag-sheet-brand img {
    width: 24px;
    height: 24px;
    object-fit: contain;
    display: block;
  }

  .shelf-tag-sheet-title {
    font-size: 13px;
    font-weight: 800;
    color: #0f172a;
    letter-spacing: -0.01em;
    line-height: 1.2;
  }

  .shelf-tag-sheet-subtitle {
    font-size: 10px;
    color: #64748b;
    font-weight: 500;
  }

  .shelf-tag-sheet-meta {
    text-align: right;
    font-size: 10px;
    color: #475569;
    line-height: 1.4;
    font-variant-numeric: tabular-nums;
  }

  .shelf-tag-grid {
    display: grid;
    justify-content: center;
    align-content: start;
    gap: 0;
  }

  .shelf-tag-grid--standard {
    grid-template-columns: repeat(2, 368px);
  }

  .shelf-tag-grid--compact {
    grid-template-columns: repeat(3, 248px);
  }

  /* Exact 3.1cm height (31mm * 4px/mm = 124px on A4 840px canvas), joined edge-to-edge */
  .shelf-tag-card {
    position: relative;
    height: 124px;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    padding: 0 0 0 12px;
    background: #ffffff;
    border-top: 0;
    border-left: 0;
    border-right: 1px dashed #94a3b8;
    border-bottom: 1px dashed #94a3b8;
    border-radius: 0;
    overflow: hidden;
  }

  .shelf-tag-grid--standard .shelf-tag-card:nth-child(-n+2),
  .shelf-tag-grid--compact .shelf-tag-card:nth-child(-n+3) {
    border-top: 1px dashed #94a3b8;
  }

  .shelf-tag-grid--standard .shelf-tag-card:nth-child(2n+1),
  .shelf-tag-grid--compact .shelf-tag-card:nth-child(3n+1) {
    border-left: 1px dashed #94a3b8;
  }

  .shelf-tag-card--no-cut-lines {
    border-right: 1px solid #cbd5e1;
    border-bottom: 1px solid #cbd5e1;
  }

  .shelf-tag-grid--standard .shelf-tag-card--no-cut-lines:nth-child(-n+2),
  .shelf-tag-grid--compact .shelf-tag-card--no-cut-lines:nth-child(-n+3) {
    border-top: 1px solid #cbd5e1;
  }

  .shelf-tag-grid--standard .shelf-tag-card--no-cut-lines:nth-child(2n+1),
  .shelf-tag-grid--compact .shelf-tag-card--no-cut-lines:nth-child(3n+1) {
    border-left: 1px solid #cbd5e1;
  }

  .shelf-tag-card--standard {
    width: 368px;
  }

  .shelf-tag-card--compact {
    width: 248px;
    padding: 0 0 0 10px;
    gap: 7px;
  }

  .shelf-tag-card::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 4.5px;
    background: linear-gradient(180deg, #0f172a 0%, #dc2626 100%);
  }

  .shelf-tag-photo {
    width: 108px;
    height: 108px;
    flex-shrink: 0;
    background: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    box-sizing: border-box;
  }

  .shelf-tag-card--compact .shelf-tag-photo {
    width: 82px;
    height: 82px;
  }

  .shelf-tag-photo img {
    width: 125%;
    height: 125%;
    max-width: none;
    max-height: none;
    flex-shrink: 0;
    object-fit: contain;
    display: block;
  }

  .shelf-tag-photo__fallback {
    width: 82%;
    height: 82%;
    border-radius: 6px;
    background: #f1f5f9;
    border: 1px solid #e2e8f0;
    color: #475569;
    font-weight: 800;
    font-size: 26px;
    display: flex;
    align-items: center;
    justify-content: center;
    text-transform: uppercase;
  }

  .shelf-tag-card--compact .shelf-tag-photo__fallback {
    font-size: 20px;
  }

  .shelf-tag-info {
    flex: 1;
    min-width: 0;
    padding: 6px 4px 6px 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 2px;
  }

  .shelf-tag-name {
    font-size: 16px;
    font-weight: 800;
    color: #0f172a;
    line-height: 1.5;
    letter-spacing: -0.01em;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    word-break: break-word;
  }

  .shelf-tag-card--compact .shelf-tag-name {
    font-size: 13px;
    line-height: 1.46;
  }

  .shelf-tag-meta {
    font-size: 10.5px;
    font-weight: 500;
    color: #64748b;
    line-height: 1.42;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    word-break: break-word;
  }

  .shelf-tag-card--compact .shelf-tag-meta {
    font-size: 9px;
  }

  .shelf-tag-price-box {
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    justify-content: center;
    padding: 6px 10px;
    border-left: 1.5px solid #e2e8f0;
    background: #f8fafc;
    min-width: 96px;
    height: 100%;
    box-sizing: border-box;
    font-variant-numeric: tabular-nums;
  }

  .shelf-tag-card--compact .shelf-tag-price-box {
    min-width: 72px;
    padding: 5px 7px;
  }

  .shelf-tag-price-usd {
    font-size: 21px;
    font-weight: 800;
    color: #0f172a;
    line-height: 1.05;
    letter-spacing: -0.02em;
    white-space: nowrap;
  }

  .shelf-tag-card--compact .shelf-tag-price-usd {
    font-size: 15.5px;
  }

  .shelf-tag-price-khr {
    font-family: 'Battambang', 'Khmer OS Battambang', 'Inter', system-ui, sans-serif;
    font-size: 12.5px;
    font-weight: 700;
    color: #dc2626;
    line-height: 1.25;
    margin-top: 3px;
    white-space: nowrap;
  }

  .shelf-tag-card--compact .shelf-tag-price-khr {
    font-size: 10px;
    margin-top: 2px;
  }

  .shelf-tag-khr-symbol {
    font-size: 1.12em;
    margin-left: 2px;
  }

  .shelf-tag-empty {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    border: 1.5px dashed #cbd5e1;
    border-radius: 10px;
    padding: 40px 24px;
    color: #64748b;
    background: #f8fafc;
  }

  .shelf-tag-empty h4 {
    margin: 0 0 6px;
    font-size: 15px;
    font-weight: 700;
    color: #0f172a;
  }

  .shelf-tag-empty p {
    margin: 0;
    font-size: 12.5px;
  }

  .shelf-tag-sheet-footer {
    margin-top: auto;
    padding-top: 8px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 10px;
    color: #94a3b8;
  }

  /* Exact physical cm/mm units for direct A4 printing */
  @media print {
    .shelf-tag-sheet-header {
      padding-bottom: 1.8mm;
      margin-bottom: 2mm;
    }

    .shelf-tag-sheet-brand img {
      width: 6mm;
      height: 6mm;
    }

    .shelf-tag-sheet-title {
      font-size: 9.5pt;
    }

    .shelf-tag-sheet-subtitle,
    .shelf-tag-sheet-meta,
    .shelf-tag-sheet-footer {
      font-size: 7.2pt;
    }

    .shelf-tag-grid {
      gap: 0;
    }

    .shelf-tag-grid--standard {
      grid-template-columns: repeat(2, 9.2cm);
    }

    .shelf-tag-grid--compact {
      grid-template-columns: repeat(3, 6.2cm);
    }

    .shelf-tag-card {
      height: 3.1cm !important;
      padding: 0 0 0 3mm;
      gap: 2.5mm;
      border-radius: 0;
    }

    .shelf-tag-card--standard {
      width: 9.2cm;
    }

    .shelf-tag-card--compact {
      width: 6.2cm;
      padding: 0 0 0 2.5mm;
      gap: 1.8mm;
    }

    .shelf-tag-card::before {
      width: 1.1mm;
    }

    .shelf-tag-photo {
      width: 2.7cm;
      height: 2.7cm;
    }

    .shelf-tag-card--compact .shelf-tag-photo {
      width: 2.05cm;
      height: 2.05cm;
    }

    .shelf-tag-photo__fallback {
      font-size: 18pt;
    }

    .shelf-tag-card--compact .shelf-tag-photo__fallback {
      font-size: 14pt;
    }

    .shelf-tag-info {
      padding: 1.5mm 1mm 1.5mm 0;
      gap: 0.5mm;
    }

    .shelf-tag-name {
      font-size: 11.5pt;
      line-height: 1.5;
    }

    .shelf-tag-card--compact .shelf-tag-name {
      font-size: 9.2pt;
      line-height: 1.46;
    }

    .shelf-tag-meta {
      font-size: 7.6pt;
      line-height: 1.42;
    }

    .shelf-tag-card--compact .shelf-tag-meta {
      font-size: 6.5pt;
    }

    .shelf-tag-price-box {
      min-width: 24mm;
      padding: 1.5mm 2.5mm;
    }

    .shelf-tag-card--compact .shelf-tag-price-box {
      min-width: 18mm;
      padding: 1.2mm 1.8mm;
    }

    .shelf-tag-price-usd {
      font-size: 15pt;
    }

    .shelf-tag-card--compact .shelf-tag-price-usd {
      font-size: 11.2pt;
    }

    .shelf-tag-price-khr {
      font-size: 9pt;
      margin-top: 0.8mm;
    }

    .shelf-tag-card--compact .shelf-tag-price-khr {
      font-size: 7.2pt;
      margin-top: 0.6mm;
    }

    .shelf-tag-sheet-footer {
      padding-top: 2mm;
    }
  }
`;

export const SHELF_TAG_TOOLBAR_CSS = `
  .shelf-tag-toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px 16px;
    padding: 10px 14px;
    margin-bottom: 14px;
    border-radius: 10px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
  }

  .shelf-tag-toolbar__group {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px 14px;
  }

  .shelf-tag-toolbar__pill-switch {
    display: inline-flex;
    background: #e2e8f0;
    padding: 3px;
    border-radius: 8px;
    gap: 2px;
  }

  .shelf-tag-toolbar__pill-btn {
    border: none;
    background: transparent;
    color: #475569;
    font-size: 12px;
    font-weight: 600;
    padding: 5px 10px;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.15s ease;
    white-space: nowrap;
  }

  .shelf-tag-toolbar__pill-btn.active {
    background: #ffffff;
    color: #0f172a;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
  }

  .shelf-tag-toolbar__field {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 600;
    color: #334155;
  }

  .shelf-tag-toolbar__input {
    width: 72px;
    padding: 4px 8px;
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    font-size: 12.5px;
    font-weight: 700;
    color: #0f172a;
    background: #ffffff;
    text-align: right;
    font-variant-numeric: tabular-nums;
  }

  .shelf-tag-toolbar__input:focus {
    outline: none;
    border-color: #2563eb;
    box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.12);
  }

  .shelf-tag-toolbar__select {
    padding: 4px 8px;
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
    color: #0f172a;
    background: #ffffff;
    cursor: pointer;
  }

  .shelf-tag-toolbar__toggle {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 12.5px;
    font-weight: 600;
    color: #0f172a;
    cursor: pointer;
    user-select: none;
  }

  .shelf-tag-toolbar__toggle input {
    accent-color: #0284c7;
    width: 15px;
    height: 15px;
    cursor: pointer;
  }

  .shelf-tag-toolbar__badge {
    display: inline-flex;
    align-items: center;
    padding: 2px 8px;
    border-radius: 9999px;
    font-size: 11px;
    font-weight: 600;
    background: #e0f2fe;
    color: #0369a1;
  }

  .shelf-tag-toolbar__badge--muted {
    background: #f1f5f9;
    color: #64748b;
  }

  @media (max-width: 640px) {
    .shelf-tag-toolbar {
      padding: 8px 10px;
      gap: 8px;
    }

    .shelf-tag-toolbar__pill-btn {
      font-size: 11px;
      padding: 4px 8px;
    }
  }
`;
