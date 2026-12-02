import React, { useEffect, useMemo, useState } from 'react';
import StyleOutlinedIcon from '@mui/icons-material/StyleOutlined';
import QrCode2OutlinedIcon from '@mui/icons-material/QrCode2Outlined';
import ContentCutOutlinedIcon from '@mui/icons-material/ContentCutOutlined';
import logo from '../../../assets/images/logo.png';
import PrintModal from '../../../components/ui/PrintModal/PrintModal';
import { formatVariantAttributes } from '../services/productService';
import { SHELF_TAG_CSS, SHELF_TAG_TOOLBAR_CSS } from './shelfTagStyles';

const TAG_OPTION_COLUMNS = [
  { id: 'variant', label: 'Variant / Detail', icon: StyleOutlinedIcon },
  { id: 'sku', label: 'SKU', icon: QrCode2OutlinedIcon },
  { id: 'cutLines', label: 'Cut Lines', icon: ContentCutOutlinedIcon },
];

const WIDTH_PRESETS = {
  standard: {
    id: 'standard',
    label: '9.2 × 3.1 cm (2/row)',
    widthLabel: '9.2 × 3.1 cm',
    cols: 2,
    page1Size: 16,
    subsequentSize: 16,
  },
  compact: {
    id: 'compact',
    label: '6.2 × 3.1 cm (3/row)',
    widthLabel: '6.2 × 3.1 cm',
    cols: 3,
    page1Size: 24,
    subsequentSize: 24,
  },
};

const ShelfTagImage = ({ src, name, zoom = 125 }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const initial = (name || '?').trim().charAt(0).toUpperCase() || '?';

  if (!src || failed) {
    return <span className="shelf-tag-photo__fallback">{initial}</span>;
  }

  return (
    <img
      src={src}
      alt=""
      crossOrigin="anonymous"
      style={{ width: `${zoom}%`, height: `${zoom}%` }}
      onError={() => setFailed(true)}
    />
  );
};

const formatKhrAmount = (usdPrice, rate) => {
  const khr = Math.round(Number(usdPrice || 0) * rate);
  return khr.toLocaleString('en-US');
};

const buildTagMetaLine = (item, showVariant, showSku) => {
  const parts = [];

  if (showVariant) {
    const attrText = formatVariantAttributes(item);
    if (attrText && attrText !== '-') {
      parts.push(attrText);
    }
    const detail = item.other && String(item.other).trim();
    if (detail && detail !== '-') {
      parts.push(detail);
    }
  }

  if (showSku && item.sku) {
    parts.push(item.sku);
  }

  return parts.join(' • ');
};

const ShelfPriceTagModal = ({
  isOpen,
  onClose,
  items = [],
  subtitle = 'Store Shelf Strip Labels',
  fileNamePrefix = 'Shelf_Price_Tags',
}) => {
  const [widthPreset, setWidthPreset] = useState('standard');
  const [exchangeRate, setExchangeRate] = useState('4100');
  const [hideZeroPrice, setHideZeroPrice] = useState(true);
  const [copies, setCopies] = useState(1);
  const [photoZoom, setPhotoZoom] = useState(125);
  const [activeOptions, setActiveOptions] = useState(['variant', 'cutLines']);

  const safeRate = useMemo(() => {
    const parsed = Number(exchangeRate);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 4100;
  }, [exchangeRate]);

  const handleToggleOption = (optId) => {
    setActiveOptions((prev) =>
      prev.includes(optId) ? prev.filter((id) => id !== optId) : [...prev, optId]
    );
  };

  const { printableTags, hiddenZeroCount } = useMemo(() => {
    const rawList = Array.isArray(items) ? items : [];
    let zeroCount = 0;

    const filtered = rawList.filter((item) => {
      const price = Number(item.unit_price ?? item.price ?? 0);
      if (price <= 0) {
        zeroCount += 1;
        if (hideZeroPrice) return false;
      }
      return true;
    });

    const expanded = [];
    filtered.forEach((item, idx) => {
      for (let c = 0; c < copies; c++) {
        expanded.push({
          ...item,
          _tagKey: `${item.variant_id || item.id || idx}-${c}`,
        });
      }
    });

    return {
      printableTags: expanded,
      hiddenZeroCount: zeroCount,
    };
  }, [items, hideZeroPrice, copies]);

  const preset = WIDTH_PRESETS[widthPreset] || WIDTH_PRESETS.standard;

  const pages = useMemo(() => {
    if (printableTags.length === 0) return [[]];

    const list = [];
    list.push(printableTags.slice(0, preset.page1Size));
    let cursor = preset.page1Size;
    while (cursor < printableTags.length) {
      list.push(printableTags.slice(cursor, cursor + preset.subsequentSize));
      cursor += preset.subsequentSize;
    }
    return list;
  }, [printableTags, preset]);

  const showVariant = activeOptions.includes('variant');
  const showSku = activeOptions.includes('sku');
  const showCutLines = activeOptions.includes('cutLines');

  const toolbarContent = (
    <div className="shelf-tag-toolbar">
      <div className="shelf-tag-toolbar__group">
        <div className="shelf-tag-toolbar__pill-switch" role="group" aria-label="Tag width preset">
          {Object.values(WIDTH_PRESETS).map((p) => (
            <button
              key={p.id}
              type="button"
              className={`shelf-tag-toolbar__pill-btn ${widthPreset === p.id ? 'active' : ''}`}
              onClick={() => setWidthPreset(p.id)}
            >
              {p.label}
            </button>
          ))}
        </div>

        <label className="shelf-tag-toolbar__field">
          <span>1$ =</span>
          <input
            type="number"
            min="1"
            step="50"
            value={exchangeRate}
            onChange={(e) => setExchangeRate(e.target.value)}
            className="shelf-tag-toolbar__input"
            aria-label="KHR exchange rate"
          />
          <span>៛</span>
        </label>

        <label className="shelf-tag-toolbar__field">
          <span>Copies</span>
          <select
            value={copies}
            onChange={(e) => setCopies(Number(e.target.value) || 1)}
            className="shelf-tag-toolbar__select"
            aria-label="Copies per product tag"
          >
            <option value={1}>1x</option>
            <option value={2}>2x</option>
            <option value={3}>3x</option>
            <option value={4}>4x</option>
          </select>
        </label>

        <label className="shelf-tag-toolbar__field">
          <span>Zoom</span>
          <select
            value={photoZoom}
            onChange={(e) => setPhotoZoom(Number(e.target.value) || 125)}
            className="shelf-tag-toolbar__select"
            aria-label="Product photo zoom"
          >
            <option value={100}>100%</option>
            <option value={125}>125%</option>
            <option value={140}>140%</option>
            <option value={150}>150%</option>
            <option value={160}>160%</option>
          </select>
        </label>
      </div>

      <div className="shelf-tag-toolbar__group">
        <label className="shelf-tag-toolbar__toggle">
          <input
            type="checkbox"
            checked={hideZeroPrice}
            onChange={(e) => setHideZeroPrice(e.target.checked)}
          />
          <span>Hide $0.00</span>
        </label>

        {hiddenZeroCount > 0 && (
          <span
            className={`shelf-tag-toolbar__badge ${
              hideZeroPrice ? 'shelf-tag-toolbar__badge--muted' : ''
            }`}
          >
            {hideZeroPrice ? `${hiddenZeroCount} skipped` : `${hiddenZeroCount} $0.00 included`}
          </span>
        )}

        <span className="shelf-tag-toolbar__badge">
          {printableTags.length} {printableTags.length === 1 ? 'tag' : 'tags'}
        </span>
      </div>
    </div>
  );

  return (
    <>
      <style>{`${SHELF_TAG_CSS}\n${SHELF_TAG_TOOLBAR_CSS}`}</style>
      <PrintModal
        isOpen={isOpen}
        onClose={onClose}
        title="Print Shelf Price Tags (3.1 cm)"
        fileName={`${fileNamePrefix}_${new Date().toISOString().split('T')[0]}`}
        optionalColumns={TAG_OPTION_COLUMNS}
        selectedColumns={activeOptions}
        onToggleColumn={handleToggleOption}
        toolbarContent={toolbarContent}
        printStyles={SHELF_TAG_CSS}
        defaultFormat="print"
        enablePrint
        pages={pages}
        renderPage={(pageItems, pageNumber, totalPages) => (
          <div className="shelf-tag-sheet">
            {pageNumber === 1 && (
              <div className="shelf-tag-sheet-header">
                <div className="shelf-tag-sheet-brand">
                  <img src={logo} alt="Moon IMS" />
                  <div>
                    <div className="shelf-tag-sheet-title">SHELF PRICE TAGS</div>
                    <div className="shelf-tag-sheet-subtitle">{subtitle}</div>
                  </div>
                </div>

                <div className="shelf-tag-sheet-meta">
                  <div>
                    Tag size: <strong>{preset.widthLabel}</strong> • Rate:{' '}
                    <strong>1$ = {safeRate.toLocaleString('en-US')} ៛</strong>
                  </div>
                  <div>
                    Total tags: <strong>{printableTags.length}</strong> • Date:{' '}
                    {new Date().toLocaleDateString('en-GB')}
                  </div>
                </div>
              </div>
            )}

            {pageItems.length === 0 ? (
              <div className="shelf-tag-empty">
                <h4>No priced products to print</h4>
                <p>
                  {hiddenZeroCount > 0
                    ? `${hiddenZeroCount} item(s) have a $0.00 price. Uncheck "Hide $0.00" above if you want to include them.`
                    : 'No matching active product variants were found.'}
                </p>
              </div>
            ) : (
              <div className={`shelf-tag-grid shelf-tag-grid--${preset.id}`}>
                {pageItems.map((item) => {
                  const name = item.product_name || item.name || 'Unnamed Product';
                  const price = Number(item.unit_price ?? item.price ?? 0);
                  const imageSrc = item.image_url || item.imageUrl || item.imagePreview || item.image || '';
                  const metaLine = buildTagMetaLine(item, showVariant, showSku);

                  return (
                    <div
                      key={item._tagKey}
                      className={`shelf-tag-card shelf-tag-card--${preset.id} ${
                        showCutLines ? '' : 'shelf-tag-card--no-cut-lines'
                      }`}
                    >
                      <div className="shelf-tag-photo">
                        <ShelfTagImage src={imageSrc} name={name} zoom={photoZoom} />
                      </div>

                      <div className="shelf-tag-info">
                        <div className="shelf-tag-name">{name}</div>
                        {metaLine && <div className="shelf-tag-meta">{metaLine}</div>}
                      </div>

                      <div className="shelf-tag-price-box">
                        <div className="shelf-tag-price-usd">${price.toFixed(2)}</div>
                        <div className="shelf-tag-price-khr">
                          {formatKhrAmount(price, safeRate)}
                          <span className="shelf-tag-khr-symbol">៛</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="shelf-tag-sheet-footer">
              <span>Print at 100% (Actual Size) on A4 for exact 3.1 cm shelf height</span>
              <span>
                Page {pageNumber} of {totalPages}
              </span>
            </div>
          </div>
        )}
      />
    </>
  );
};

export default ShelfPriceTagModal;
