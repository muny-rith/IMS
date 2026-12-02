import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Close as CloseIcon,
  Tune as SlidersIcon,
  CheckBox as CheckBoxIcon,
  CheckBoxOutlineBlank as CheckBoxOutlineBlankIcon,
  DescriptionOutlined as CsvIcon,
  TableChartOutlined as ExcelIcon,
  PictureAsPdfOutlined as PdfIcon,
  PrintOutlined as PrintIcon,
} from '@mui/icons-material';
import { CircularProgress } from '@mui/material';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import './PrintModal.css';

/**
 * Reusable PrintModal Component
 *
 * Modeled after MoonPulse's ExportModal:
 * - Header with Title and Close button
 * - Optional Column Customizer Bar (Checkboxes)
 * - Centered A4 Preview Stage with paper shadow and navy headers
 * - Bottom Footer with format description, segmented format selector (CSV, Excel, PDF, Print),
 *   Cancel and Download/Print actions.
 *
 * @param {boolean} isOpen - Whether modal is visible
 * @param {Function} onClose - Handler to close modal
 * @param {string} [title='Export & Print Report'] - Modal title
 * @param {string} [fileName='Report'] - Base name for downloaded files
 * @param {Array<Object>} [optionalColumns] - Config of optional toggleable columns: [{ id: 'brand', label: 'Brand', icon: ... }]
 * @param {Array<string>} [selectedColumns] - Currently checked column ids
 * @param {Function} [onToggleColumn] - Callback when toggling a column
 * @param {Function} [onExportCsv] - Callback when CSV format is selected & downloaded
 * @param {Function} [onExportExcel] - Callback when Excel format is selected & downloaded
 * @param {Array<any>} [pages] - Optional array of paginated page items
 * @param {Function} [renderPage] - Render function: (pageData, pageNum, totalPages) => ReactNode
 * @param {React.ReactNode} [children] - Content rendered inside preview page if pages array not used
 */
const ScaledPreviewPage = ({ children, scale, baseWidth = 840 }) => {
  const pageRef = useRef(null);
  const [pageHeight, setPageHeight] = useState(0);

  useEffect(() => {
    const el = pageRef.current;
    if (!el) return;

    const updateHeight = () => {
      if (el) setPageHeight(el.offsetHeight);
    };

    updateHeight();

    let ro;
    if (window.ResizeObserver) {
      ro = new ResizeObserver(updateHeight);
      ro.observe(el);
    }

    const imgs = el.querySelectorAll('img');
    imgs.forEach((img) => {
      if (!img.complete) {
        img.addEventListener('load', updateHeight, { once: true });
      }
    });

    return () => {
      if (ro) ro.disconnect();
    };
  }, [children, scale]);

  if (scale >= 0.99) {
    return children;
  }

  const estimatedHeight = pageHeight > 0 ? pageHeight : Math.round(baseWidth * 1.414);
  const scaledHeight = Math.round(estimatedHeight * scale);
  const scaledWidth = Math.round(baseWidth * scale);

  return (
    <div
      style={{
        width: `${scaledWidth}px`,
        height: `${scaledHeight}px`,
        position: 'relative',
        overflow: 'hidden',
        flexShrink: 0,
        alignSelf: 'center',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
        borderRadius: '4px',
        backgroundColor: '#ffffff',
      }}
    >
      <div
        ref={pageRef}
        style={{
          width: `${baseWidth}px`,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          boxSizing: 'border-box',
        }}
      >
        {children}
      </div>
    </div>
  );
};

const BASE_PRINT_DOCUMENT_CSS = `
  @page {
    size: A4 portrait;
    margin: 0;
  }
  * {
    box-sizing: border-box;
  }
  html, body {
    margin: 0;
    padding: 0;
    width: 210mm;
    background: #ffffff;
    font-family: 'Inter', 'Battambang', 'Khmer OS Battambang', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    -webkit-font-smoothing: antialiased;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .print-preview-page {
    width: 210mm;
    height: 297mm;
    min-height: 297mm;
    background: #ffffff;
    padding: 8mm 9mm;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    page-break-after: always;
    break-after: page;
  }
  .print-preview-page:last-child {
    page-break-after: auto;
    break-after: auto;
  }
  .print-preview-page > * {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-height: 0;
  }
  .print-report-table {
    width: 100%;
    font-size: 9.5pt;
    border-collapse: collapse;
    table-layout: fixed;
    margin-top: 2mm;
  }
  .print-report-table th {
    padding: 2mm 2.5mm;
    text-align: left;
    font-weight: 700;
    background-color: #0f172a;
    color: #ffffff;
    font-size: 9pt;
    border-right: 1px solid rgba(255, 255, 255, 0.12);
    vertical-align: middle;
  }
  .print-report-table th:last-child {
    border-right: none;
  }
  .print-report-table td {
    padding: 1.6mm 2.5mm;
    color: #334155;
    border-bottom: 1px solid #e2e8f0;
    border-right: 1px solid #f1f5f9;
    text-align: left;
    font-size: 9pt;
    line-height: 1.35;
    vertical-align: middle;
    word-break: break-word;
    font-variant-numeric: tabular-nums;
  }
  .print-report-table td:last-child {
    border-right: none;
  }
  .print-report-table tbody tr:nth-child(even) {
    background-color: #f8fafc;
  }
  .print-report-table tfoot tr {
    background-color: #f1f5f9;
    border-top: 2px solid #0f172a;
  }
  .print-report-table tfoot td {
    color: #0f172a;
    font-weight: 700;
    border-bottom: none;
    padding: 2mm 2.5mm;
  }
`;

const waitForImagesToSettle = async (rootEl, timeoutMs = 4000) => {
  if (!rootEl) return;
  const imgs = Array.from(rootEl.querySelectorAll('img'));
  if (imgs.length === 0) return;

  await Promise.race([
    Promise.all(
      imgs.map((img) => {
        if (img.complete) return Promise.resolve();
        return new Promise((resolve) => {
          img.addEventListener('load', resolve, { once: true });
          img.addEventListener('error', resolve, { once: true });
        });
      })
    ),
    new Promise((resolve) => setTimeout(resolve, timeoutMs)),
  ]);
};

const PrintModal = ({
  isOpen,
  onClose,
  title = 'Export & Print Report',
  fileName = 'Report',
  optionalColumns = [],
  selectedColumns = [],
  onToggleColumn = null,
  toolbarContent = null,
  printStyles = '',
  enablePrint = true,
  defaultFormat = 'pdf',
  onExportCsv = null,
  onExportExcel = null,
  pages = null,
  renderPage = null,
  children = null,
}) => {
  const [selectedFormat, setSelectedFormat] = useState(defaultFormat);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const offscreenContainerRef = useRef(null);
  const previewWrapperRef = useRef(null);
  const [previewScale, setPreviewScale] = useState(1);

  useEffect(() => {
    if (isOpen) {
      setSelectedFormat(defaultFormat);
    }
  }, [isOpen, defaultFormat]);

  // Auto-calculate scale on window resize or container resize
  useEffect(() => {
    if (!isOpen) return;

    const el = previewWrapperRef.current;
    if (!el) return;

    const updateScale = () => {
      const availableWidth = el.clientWidth - 16;
      const baseWidth = 840;
      if (availableWidth > 0 && availableWidth < baseWidth) {
        const s = Number((availableWidth / baseWidth).toFixed(3));
        setPreviewScale(Math.max(0.25, Math.min(1, s)));
      } else {
        setPreviewScale(1);
      }
    };

    updateScale();
    const animId = requestAnimationFrame(updateScale);

    let ro;
    if (window.ResizeObserver) {
      ro = new ResizeObserver(updateScale);
      ro.observe(el);
    }

    const handleResize = () => updateScale();
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      if (ro) ro.disconnect();
      window.removeEventListener('resize', handleResize);
    };
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen && !isGeneratingPdf) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, isGeneratingPdf]);

  const formatOptions = useMemo(
    () => [
      ...(onExportCsv
        ? [{ value: 'csv', label: 'CSV', icon: CsvIcon, desc: 'Plain spreadsheet data, opens anywhere' }]
        : []),
      ...(onExportExcel
        ? [{ value: 'excel', label: 'Excel', icon: ExcelIcon, desc: 'Formatted .xlsx workbook with clickable links' }]
        : []),
      { value: 'pdf', label: 'PDF', icon: PdfIcon, desc: 'Printable A4 PDF file (print at 100% Actual Size)' },
      ...(enablePrint
        ? [{ value: 'print', label: 'Print', icon: PrintIcon, desc: 'Direct A4 printer output with crisp vector text' }]
        : []),
    ],
    [onExportCsv, onExportExcel, enablePrint]
  );

  // Make sure selectedFormat is valid
  useEffect(() => {
    if (!formatOptions.some((opt) => opt.value === selectedFormat)) {
      setSelectedFormat(formatOptions[0]?.value || 'pdf');
    }
  }, [selectedFormat, formatOptions]);

  // Direct A4 browser print via an isolated iframe so app-level A5 @media print rules never interfere
  const handleBrowserPrint = async () => {
    if (!offscreenContainerRef.current || isGeneratingPdf) return;

    const pageElements = offscreenContainerRef.current.querySelectorAll('.print-preview-page');
    if (pageElements.length === 0) {
      console.warn('[PrintModal] No .print-preview-page elements found to print.');
      return;
    }

    const iframe = document.createElement('iframe');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.style.visibility = 'hidden';
    document.body.appendChild(iframe);

    const cleanup = () => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    };

    try {
      setIsGeneratingPdf(true);
      const doc = iframe.contentDocument || iframe.contentWindow?.document;
      if (!doc) throw new Error('Unable to open print frame.');

      const pagesMarkup = Array.from(pageElements)
        .map((el) => el.outerHTML)
        .join('');

      const safeTitle = String(title || 'Print').replace(/[<>&"']/g, '');
      const baseOrigin = window.location?.origin || '';
      doc.open();
      doc.write(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  ${baseOrigin ? `<base href="${baseOrigin}/" />` : ''}
  <title>${safeTitle}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Battambang:wght@400;700&display=swap" rel="stylesheet">
  <style>${BASE_PRINT_DOCUMENT_CSS}\n${printStyles || ''}</style>
</head>
<body>${pagesMarkup}</body>
</html>`);
      doc.close();

      if (doc.fonts?.ready) {
        await Promise.race([doc.fonts.ready, new Promise((r) => setTimeout(r, 2500))]);
      }
      await waitForImagesToSettle(doc.body, 4000);

      const win = iframe.contentWindow;
      if (!win) throw new Error('Print window unavailable.');

      win.addEventListener('afterprint', cleanup, { once: true });
      win.focus();
      win.print();
      setTimeout(cleanup, 60000);
    } catch (err) {
      cleanup();
      console.error('[PrintModal] Print error:', err);
      alert('Failed to open print dialog. Please try downloading as PDF instead.');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // High-Resolution Multi-page PDF Download
  const handleDownloadPdf = async () => {
    if (!offscreenContainerRef.current || isGeneratingPdf) return;

    try {
      setIsGeneratingPdf(true);
      const pageElements = offscreenContainerRef.current.querySelectorAll('.print-preview-page');

      if (pageElements.length === 0) {
        console.warn('[PrintModal] No .print-preview-page elements found to generate PDF.');
        return;
      }

      await document.fonts.ready;
      await waitForImagesToSettle(offscreenContainerRef.current, 5000);

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      for (let i = 0; i < pageElements.length; i++) {
        const pageEl = pageElements[i];

        const canvas = await html2canvas(pageEl, {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
          logging: false,
          scrollX: 0,
          scrollY: 0,
          windowWidth: 840,
          imageTimeout: 15000,
        });

        const imgData = canvas.toDataURL('image/png');

        if (i > 0) {
          pdf.addPage();
        }

        // Exact aspect ratio calculation: NEVER stretch or squash height
        const imgProps = pdf.getImageProperties(imgData);
        const pdfWidth = pageWidth;
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, Math.min(pageHeight, pdfHeight), undefined, 'FAST');
      }

      const cleanFileName = fileName.replace(/[\\/:*?"<>|]/g, '').trim() || 'Report';
      pdf.save(`${cleanFileName}.pdf`);
    } catch (err) {
      console.error('[PrintModal] PDF generation error:', err);
      alert('Failed to generate PDF. You can use the Print option instead.');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleAction = async () => {
    if (selectedFormat === 'csv' && onExportCsv) {
      onExportCsv(selectedColumns);
      onClose();
    } else if (selectedFormat === 'excel' && onExportExcel) {
      onExportExcel(selectedColumns);
      onClose();
    } else if (selectedFormat === 'pdf') {
      await handleDownloadPdf();
      onClose();
    } else if (selectedFormat === 'print') {
      await handleBrowserPrint();
    }
  };

  if (!isOpen) return null;

  const totalPagesCount = Array.isArray(pages) && pages.length > 0 ? pages.length : 1;
  const currentFormatDesc = formatOptions.find((o) => o.value === selectedFormat)?.desc;

  // Render individual page content
  const renderSinglePage = (pageData, pageNumber) => (
    <div key={pageNumber} className="print-preview-page">
      {typeof renderPage === 'function' ? renderPage(pageData, pageNumber, totalPagesCount) : children}
    </div>
  );

  return (
    <div className="print-modal-overlay" onClick={onClose}>
      <div className="print-modal-container" onClick={(e) => e.stopPropagation()}>
        {/* Close Button (Top-Right) */}
        <button
          type="button"
          onClick={onClose}
          className="print-modal-close"
          disabled={isGeneratingPdf}
          aria-label="Close modal"
        >
          <CloseIcon fontSize="small" />
        </button>

        <div className="print-modal-content">
          {/* Header Title */}
          <div className="print-modal-header-row">
            <h2 className="print-modal-title">{title}</h2>
          </div>

          {/* Optional Columns Customizer Bar */}
          {optionalColumns.length > 0 && (
            <div className="print-columns-customizer">
              <div className="print-customizer-header">
                <SlidersIcon sx={{ fontSize: 16, color: '#0284c7' }} />
                <span className="print-customizer-title">Customize Report Columns</span>
              </div>

              <div className="print-columns-grid">
                {optionalColumns.map((col) => {
                  const isChecked = selectedColumns.includes(col.id);
                  const IconComponent = col.icon;
                  return (
                    <label
                      key={col.id}
                      className="print-col-checkbox-label"
                      title={col.desc || `Toggle ${col.label}`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => onToggleColumn && onToggleColumn(col.id)}
                      />
                      <div className="print-col-checkbox-indicator">
                        {isChecked ? (
                          <CheckBoxIcon sx={{ fontSize: 17, color: '#0284c7' }} />
                        ) : (
                          <CheckBoxOutlineBlankIcon sx={{ fontSize: 17, color: '#94a3b8' }} />
                        )}
                      </div>
                      {IconComponent && <IconComponent sx={{ fontSize: 15, color: isChecked ? '#0284c7' : '#64748b' }} />}
                      <span className={`print-col-name ${isChecked ? 'selected' : ''}`}>
                        {col.label}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Optional Custom Toolbar Slot (e.g. Shelf Tag Settings) */}
          {toolbarContent}

          {/* Report Preview Wrapper (Soft grey-blue background) */}
          <div className="print-preview-wrapper" ref={previewWrapperRef}>
            {Array.isArray(pages) && pages.length > 0
              ? pages.map((pageData, idx) => {
                const scaledWidth = previewScale < 0.99 ? `${Math.round(840 * previewScale)}px` : '100%';
                return (
                  <div
                    key={idx}
                    style={{
                      width: scaledWidth,
                      maxWidth: '840px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      marginBottom: '20px',
                      alignSelf: 'center',
                    }}
                  >
                    <ScaledPreviewPage scale={previewScale} baseWidth={840}>
                      {renderSinglePage(pageData, idx + 1)}
                    </ScaledPreviewPage>
                  </div>
                );
              })
              : (
                <div
                  style={{
                    width: previewScale < 0.99 ? `${Math.round(840 * previewScale)}px` : '100%',
                    maxWidth: '840px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                    marginBottom: '20px',
                    alignSelf: 'center',
                  }}
                >
                  <ScaledPreviewPage scale={previewScale} baseWidth={840}>
                    {renderSinglePage(null, 1)}
                  </ScaledPreviewPage>
                </div>
              )}
          </div>

          {/* Bottom Bar: Format Selection & Actions */}
          <div className="print-modal-footer">
            <div className="print-format-desc">{currentFormatDesc}</div>

            <div className="print-controls">
              <div className="print-format-selector">
                {formatOptions.map((opt) => {
                  const selected = selectedFormat === opt.value;
                  const Icon = opt.icon;
                  return (
                    <label key={opt.value} className="print-format-option">
                      <input
                        type="radio"
                        name="print-format"
                        value={opt.value}
                        checked={selected}
                        onChange={() => setSelectedFormat(opt.value)}
                        disabled={isGeneratingPdf}
                      />
                      <div className={`print-format-label ${selected ? 'selected' : ''}`}>
                        <Icon sx={{ fontSize: 15 }} />
                        {opt.label}
                      </div>
                    </label>
                  );
                })}
              </div>

              <div className="print-controls-divider" />

              <div className="print-actions">
                <button
                  type="button"
                  onClick={onClose}
                  className="print-btn-cancel"
                  disabled={isGeneratingPdf}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAction}
                  className="print-btn-download"
                  disabled={isGeneratingPdf}
                >
                  {isGeneratingPdf && <CircularProgress size={14} color="inherit" />}
                  {isGeneratingPdf
                    ? (selectedFormat === 'print' ? 'Preparing...' : 'Generating...')
                    : (selectedFormat === 'print' ? 'Print' : 'Download')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hidden off-screen container for exact A4 physical millimeter PDF generation */}
      <div ref={offscreenContainerRef} className="print-offscreen-container">
        {Array.isArray(pages) && pages.length > 0
          ? pages.map((pageData, idx) => renderSinglePage(pageData, idx + 1))
          : renderSinglePage(null, 1)}
      </div>
    </div>
  );
};

export default PrintModal;
