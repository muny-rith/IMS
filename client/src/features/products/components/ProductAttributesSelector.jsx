import React, { useMemo, useState } from 'react';
import AddIcon from '@mui/icons-material/Add';
import MultiSelect from '../../../components/ui/MultiSelect/MultiSelect';
import Button from '../../../components/ui/Button/Button';
import Input from '../../../components/ui/Input/Input';

const ProductAttributesSelector = ({
  allAttributes = [],
  categoryAttributes = [],
  productAttributes = [],
  onChange,
  canCreateAttribute = false,
  onCreateAttribute,
}) => {
  const [creating, setCreating] = useState(false);
  const [newAttrName, setNewAttrName] = useState('');
  const [creatingError, setCreatingError] = useState('');
  const [savingAttr, setSavingAttr] = useState(false);

  // Filter out attributes that are already assigned to this category
  const availableOptions = useMemo(() => {
    return allAttributes
      .filter((a) => !categoryAttributes.find((ca) => ca.attribute_id === a.attribute_id))
      .map((a) => ({
        value: a.attribute_id,
        label: a.attribute_name,
      }));
  }, [allAttributes, categoryAttributes]);

  // Current selected attribute IDs
  const selectedValues = useMemo(() => {
    return (productAttributes || []).map((a) => a.attribute_id);
  }, [productAttributes]);

  const handleChange = (newIds) => {
    const nextAttrs = newIds
      .map((id) => allAttributes.find((a) => String(a.attribute_id) === String(id)))
      .filter(Boolean);
    onChange(nextAttrs);
  };

  const handleCreateSubmit = async () => {
    const trimmed = newAttrName.trim();
    if (!trimmed) {
      setCreatingError('Enter an attribute name (e.g. Scent).');
      return;
    }

    const lower = trimmed.toLowerCase();
    const inCategory = categoryAttributes.find(
      (a) => (a.attribute_name || '').trim().toLowerCase() === lower
    );
    if (inCategory) {
      setCreatingError(`"${inCategory.attribute_name}" is already included in this category.`);
      return;
    }

    const existing = allAttributes.find(
      (a) => (a.attribute_name || '').trim().toLowerCase() === lower
    );
    if (existing) {
      if (!productAttributes.some((pa) => pa.attribute_id === existing.attribute_id)) {
        onChange([...productAttributes, existing]);
      }
      setNewAttrName('');
      setCreatingError('');
      setCreating(false);
      return;
    }

    if (!onCreateAttribute) return;

    setSavingAttr(true);
    setCreatingError('');
    const res = await onCreateAttribute(trimmed);
    setSavingAttr(false);

    if (res?.success) {
      setNewAttrName('');
      setCreatingError('');
      setCreating(false);
    } else {
      setCreatingError(res?.message || 'Failed to create attribute.');
    }
  };

  return (
    <div className="product-matrix-attrs-box">
      <div className="product-matrix-attrs-box__header">
        <div className="product-matrix-attrs-box__label">
          <span>Add Custom Attributes</span>
        </div>

        {canCreateAttribute && onCreateAttribute && !creating && (
          <button
            type="button"
            className="product-matrix-attrs-box__new-btn"
            onClick={() => {
              setCreating(true);
              setCreatingError('');
            }}
          >
            <AddIcon sx={{ fontSize: 15 }} />
            <span>New Attribute</span>
          </button>
        )}
      </div>

      {creating && (
        <div className="product-matrix-attrs-creator">
          <div className="product-matrix-attrs-creator__row">
            <Input
              type="text"
              placeholder="e.g. Scent, Flavor, Material"
              value={newAttrName}
              onChange={(e) => {
                setNewAttrName(e.target.value);
                if (creatingError) setCreatingError('');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  e.stopPropagation();
                  handleCreateSubmit();
                } else if (e.key === 'Escape') {
                  e.preventDefault();
                  e.stopPropagation();
                  setCreating(false);
                  setNewAttrName('');
                  setCreatingError('');
                }
              }}
              autoFocus
            />
            <Button
              type="button"
              size="sm"
              variant="primary"
              loading={savingAttr}
              onClick={handleCreateSubmit}
            >
              Add
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={savingAttr}
              onClick={() => {
                setCreating(false);
                setNewAttrName('');
                setCreatingError('');
              }}
            >
              Cancel
            </Button>
          </div>
          {creatingError && (
            <span className="product-matrix-attrs-creator__error">{creatingError}</span>
          )}
        </div>
      )}

      <MultiSelect
        placeholder="Select custom attributes (e.g. Size, Flavor)..."
        options={availableOptions}
        selectedValues={selectedValues}
        onChange={handleChange}
        maxTagsVisible={4}
        width="100%"
        popoverWidth="100%"
      />
    </div>
  );
};

export default ProductAttributesSelector;
