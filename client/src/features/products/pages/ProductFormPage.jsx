import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CloseIcon from '@mui/icons-material/Close';
import ErrorOutlineOutlinedIcon from '@mui/icons-material/ErrorOutlineOutlined';
import SaveIcon from '@mui/icons-material/Save';

import Button from '../../../components/ui/Button/Button';
import {
  createAttribute,
  fetchAttributes,
  fetchAttributeValues,
} from '../../attributes/services/attributeService';
import { useAuth } from '../../auth/hooks/useAuth';
import { useProducts } from '../hooks/useProducts';
import ProductBasicInfoForm from '../components/ProductBasicInfoForm';
import ProductAttributesSelector from '../components/ProductAttributesSelector';
import ProductVariantsStudio from '../components/ProductVariantsStudio';
import ProductFormSkeleton from '../components/ProductFormSkeleton';
import './ProductFormPage.css';


const RULES = {
  name: { required: 'Name is required' },
  categoryId: { required: 'Category is required' },
};

const EMPTY_FORM = {
  name: '',
  categoryId: '',
  brandId: '',
  department: '',
  imageUrl: '',
};

const createEmptyVariant = () => ({
  id: `new-${Date.now()}-${Math.random().toString(36).slice(2)}`,
  variant_id: null,
  sku: '',
  unit_price: '',
  openingQty: '',
  openingNote: '',
  reservedQty: 0,
  other: '',
  attributes: {},
  imageFile: null,
  imageUrl: '',
  imagePreview: '',
});

const normalizeVariantRows = (variantRows = []) =>
  variantRows.map((variant) => ({
    id: variant.variant_id || variant.id || `new-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    variant_id: variant.variant_id || null,
    sku: variant.sku ?? '',
    unit_price: variant.unit_price ?? '',
    openingQty: variant.openingQty ?? variant.on_hand_qty ?? 0,
    openingNote: '',
    reservedQty: variant.reservedQty ?? variant.reserved_qty ?? 0,
    other: variant.other ?? '',
    attributes: variant.attributes ?? {},
    imageFile: null,
    imageUrl: variant.imageUrl ?? variant.image_url ?? '',
    imagePreview: variant.imagePreview ?? variant.imageUrl ?? variant.image_url ?? '',
    is_active: variant.isActive ?? variant.is_active ?? true,
  }));

const normalizeProductAttributes = (defaultValues, allAttributes) => {
  const values = defaultValues?.productAttributes ?? defaultValues?.product_attributes ?? [];

  return values
    .map((attribute) => {
      const attributeId = Number(attribute.attribute_id ?? attribute);
      return allAttributes.find((item) => item.attribute_id === attributeId) || {
        attribute_id: attributeId,
        attribute_name: attribute.attribute_name ?? `Attribute ${attributeId}`,
      };
    })
    .filter((attribute) => Number.isInteger(attribute.attribute_id));
};

const normalizeFormValues = (defaultValues, mode) => {
  if (!defaultValues || mode === 'create') {
    return EMPTY_FORM;
  }
  return {
    name: defaultValues.name ?? '',
    categoryId:
      defaultValues.categoryId !== undefined && defaultValues.categoryId !== null
        ? String(defaultValues.categoryId)
        : '',
    brandId:
      defaultValues.brandId !== undefined && defaultValues.brandId !== null
        ? String(defaultValues.brandId)
        : '',
    department: defaultValues.department ?? '',
    imageUrl: defaultValues.imageUrl ?? defaultValues.image ?? '',
  };
};

const ProductFormPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const { pathname, state } = location;
  const navigate = useNavigate();

  const isEdit = pathname.includes('/edit/');
  const isCreate = !isEdit;
  const mode = isEdit ? 'edit' : 'create';

  const {
    categories = [],
    brands = [],
    handleAdd,
    handleUpdate,
    fetchProductDetail,
  } = useProducts();

  const { user } = useAuth();
  const canCreateAttribute = ['admin', 'manager'].includes((user?.role || '').toLowerCase());

  const [loadingDetails, setLoadingDetails] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [defaultValues, setDefaultValues] = useState(null);

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  const [allAttributes, setAllAttributes] = useState([]);
  const [attributeValuesMap, setAttributeValuesMap] = useState({});
  const fetchedAttrIdsRef = useRef(new Set());
  const [productAttributes, setProductAttributes] = useState([]);
  const [variants, setVariants] = useState([]);
  const [deletedVariantIds, setDeletedVariantIds] = useState([]);
  const [selectedVariantId, setSelectedVariantId] = useState(null);

  const formValues = useMemo(
    () => normalizeFormValues(defaultValues, mode),
    [defaultValues, mode]
  );

  const {
    control,
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: EMPTY_FORM,
  });

  const selectedCategoryId = watch('categoryId');

  // Load product detail if editing
  useEffect(() => {
    if (isEdit && id) {
      setLoadingDetails(true);
      fetchProductDetail(id, true)
        .then((data) => {
          setDefaultValues(data);
          setLoadingDetails(false);
        })
        .catch((err) => {
          console.error(err);
          setLoadingDetails(false);
        });
    }
  }, [isEdit, id, fetchProductDetail]);

  // Load attributes globally
  useEffect(() => {
    const loadAttrs = async () => {
      try {
        const data = await fetchAttributes();
        setAllAttributes(data || []);
      } catch (e) {
        console.error(e);
      }
    };
    loadAttrs();
  }, []);

  // Initialize form state once defaultValues are loaded (or immediately if creating)
  useEffect(() => {
    if (!defaultValues && !isCreate) return;

    reset(formValues);
    setImageFile(null);
    setImagePreview(formValues.imageUrl || '');

    if (isCreate) {
      setVariants([createEmptyVariant()]);
    } else {
      setVariants(normalizeVariantRows(defaultValues?.variants || []));
    }
    setDeletedVariantIds([]);
  }, [formValues, reset, isCreate, defaultValues]);

  useEffect(() => {
    if (isCreate) {
      setProductAttributes([]);
      return;
    }
    setProductAttributes(normalizeProductAttributes(defaultValues, allAttributes));
  }, [isCreate, defaultValues, allAttributes]);

  useEffect(() => {
    return () => {
      if (imagePreview?.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const handleClose = () => {
    if (state?.from === 'catalog') {
      if (window.history.state?.idx > 0) {
        navigate(-1);
      } else {
        navigate('/products', { replace: true });
      }
    } else if (isEdit && id) {
      navigate(`/products/view/${id}`, { replace: true });
    } else if (window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      navigate('/products', { replace: true });
    }
  };

  const handleProductImageSelect = (file) => {
    if (!file) return;
    if (imagePreview?.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleRemoveImage = (e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    if (imagePreview?.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }
    setImageFile(null);
    setImagePreview('');
  };

  const handleFormSubmit = async (values) => {
    setSubmitError('');
    if (duplicateVariantState.hasDuplicates) {
      setSubmitError(
        'Each variant must have a unique combination of Attributes. Update the duplicate variants before saving.'
      );
      return;
    }

    setSubmitting(true);
    const data = {
      name: values.name.trim(),
      categoryId: values.categoryId ? Number(values.categoryId) : null,
      brandId: values.brandId ? Number(values.brandId) : null,
      department: values.department ? values.department.trim() : '',
      imageFile,
      imageUrl: formValues.imageUrl || '',
      variants: variants,
      deletedVariantIds: isEdit ? deletedVariantIds : [],
      productAttributes: productAttributes.map((a) => a.attribute_id),
    };

    const result = isCreate ? await handleAdd(data) : await handleUpdate(id, data);
    setSubmitting(false);

    if (result.success) {
      if (isEdit && id) {
        navigate(`/products/view/${id}`, { replace: true });
      } else {
        navigate('/products', { replace: true });
      }
    } else {
      setSubmitError(result.message || 'Something went wrong.');
    }
  };

  // Compute category attributes
  const categoryAttributes = useMemo(() => {
    if (!selectedCategoryId) return [];
    const cat = categories.find((c) => String(c.id) === String(selectedCategoryId));
    if (!cat || !cat.attributes || !cat.attributes.length) return [];
    return allAttributes.filter((a) => cat.attributes.includes(a.attribute_id));
  }, [selectedCategoryId, categories, allAttributes]);

  const activeAttributes = useMemo(() => {
    const combined = [...categoryAttributes];
    productAttributes.forEach((pa) => {
      if (!combined.find((ca) => ca.attribute_id === pa.attribute_id)) {
        combined.push(pa);
      }
    });
    return combined;
  }, [categoryAttributes, productAttributes]);

  const duplicateVariantState = useMemo(() => {
    const empty = {
      hasDuplicates: false,
      duplicateIds: new Set(),
      duplicateGroups: [],
    };
    if (variants.length <= 1) return empty;

    const groups = new Map();
    variants.forEach((variant, index) => {
      const attrs = variant.attributes || {};
      const parts = [];
      const summaryParts = [];

      const entries = Object.entries(attrs)
        .map(([attrId, rawVal]) => [Number(attrId), rawVal])
        .filter(([attrId]) => Number.isInteger(attrId) && attrId > 0)
        .sort(([a], [b]) => a - b);

      entries.forEach(([attrId, rawVal]) => {
        const vals = (Array.isArray(rawVal) ? rawVal : [rawVal])
          .map((item) => String(item ?? '').trim())
          .filter(Boolean);
        const normalized = [...new Set(vals.map((val) => val.toLowerCase()))].sort();
        if (normalized.length > 0) {
          parts.push(`${attrId}:${normalized.join(',')}`);
          const attrMeta = activeAttributes.find((a) => Number(a.attribute_id) === attrId);
          const attrLabel = attrMeta?.attribute_name || `Attr ${attrId}`;
          summaryParts.push(`${attrLabel}: ${vals.join(', ')}`);
        }
      });

      const signature = parts.join('|');
      const existingGroup = groups.get(signature) || {
        signature,
        summary: summaryParts.join(' • '),
        items: [],
      };
      existingGroup.items.push({
        id: variant.id,
        index,
        label: String(variant.sku || '').trim() || `Variant #${index + 1}`,
      });
      groups.set(signature, existingGroup);
    });

    const duplicateIds = new Set();
    const duplicateGroups = [];
    groups.forEach((group) => {
      if (group.items.length > 1) {
        duplicateGroups.push(group);
        group.items.forEach((item) => duplicateIds.add(item.id));
      }
    });

    return {
      hasDuplicates: duplicateGroups.length > 0,
      duplicateIds,
      duplicateGroups,
    };
  }, [variants, activeAttributes]);

  // Fetch attribute values for newly activated attributes while preserving inline local values
  useEffect(() => {
    let active = true;
    const missingAttrs = activeAttributes.filter(
      (attr) => !fetchedAttrIdsRef.current.has(attr.attribute_id)
    );
    if (missingAttrs.length === 0) return;

    missingAttrs.forEach((attr) => fetchedAttrIdsRef.current.add(attr.attribute_id));

    const loadValues = async () => {
      const results = await Promise.all(
        missingAttrs.map(async (attr) => {
          try {
            const vals = await fetchAttributeValues(attr.attribute_id);
            return { attrId: attr.attribute_id, values: vals || [], ok: true };
          } catch (e) {
            return { attrId: attr.attribute_id, values: [], ok: false };
          }
        })
      );

      if (!active) return;

      results.forEach((item) => {
        if (!item.ok) {
          fetchedAttrIdsRef.current.delete(item.attrId);
        }
      });

      setAttributeValuesMap((prev) => {
        const next = { ...prev };
        results.forEach(({ attrId, values, ok }) => {
          if (!ok) return;
          const existing = next[attrId] || [];
          const existingLower = new Set(
            values.map((item) => String(item.value ?? item).trim().toLowerCase())
          );
          const localExtras = existing.filter(
            (item) => !existingLower.has(String(item.value ?? item).trim().toLowerCase())
          );
          next[attrId] = [...values, ...localExtras];
        });
        return next;
      });
    };

    loadValues();
    return () => {
      active = false;
    };
  }, [activeAttributes]);

  const handleCreateAttribute = useCallback(async (rawName) => {
    try {
      const created = await createAttribute({ attribute_name: rawName });
      fetchedAttrIdsRef.current.add(created.attribute_id);
      setAllAttributes((prev) => {
        if (prev.some((a) => Number(a.attribute_id) === Number(created.attribute_id))) {
          return prev;
        }
        return [...prev, created].sort((a, b) =>
          (a.attribute_name || '').localeCompare(b.attribute_name || '')
        );
      });
      setAttributeValuesMap((prev) => ({
        ...prev,
        [created.attribute_id]: prev[created.attribute_id] || [],
      }));
      setProductAttributes((prev) =>
        prev.some((a) => Number(a.attribute_id) === Number(created.attribute_id))
          ? prev
          : [...prev, created]
      );
      return { success: true, data: created };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || err.message || 'Failed to create attribute.',
      };
    }
  }, []);

  const handleCreateAttributeValue = useCallback(
    (attributeId, rawValue) => {
      const trimmed = String(rawValue ?? '').trim();
      if (!trimmed) return '';

      const existingList = attributeValuesMap[attributeId] || [];
      const existingMatch = existingList.find(
        (item) => String(item.value ?? item).trim().toLowerCase() === trimmed.toLowerCase()
      );
      if (existingMatch) {
        return String(existingMatch.value ?? existingMatch);
      }

      setAttributeValuesMap((prev) => ({
        ...prev,
        [attributeId]: [
          ...(prev[attributeId] || []),
          {
            value_id: `local-${attributeId}-${trimmed.toLowerCase()}`,
            attribute_id: attributeId,
            value: trimmed,
          },
        ],
      }));
      return trimmed;
    },
    [attributeValuesMap]
  );

  const handleAddVariant = () => {
    if (submitError) setSubmitError('');
    const newVariant = createEmptyVariant();
    setVariants((prev) => [...prev, newVariant]);
    setSelectedVariantId(newVariant.id);
  };

  const handleRemoveVariant = (varId) => {
    if (submitError) setSubmitError('');
    setVariants((prev) => {
      const target = prev.find((v) => v.id === varId);
      if (target?.imagePreview?.startsWith('blob:')) {
        URL.revokeObjectURL(target.imagePreview);
      }
      if (isEdit && target?.variant_id) {
        setDeletedVariantIds((current) => [...new Set([...current, Number(target.variant_id)])]);
      }
      return prev.filter((v) => v.id !== varId);
    });
  };

  const handleVariantImageChange = (varId, fileOrEvent) => {
    const file = fileOrEvent?.target ? fileOrEvent.target.files?.[0] : fileOrEvent;
    setVariants((prev) =>
      prev.map((v) => {
        if (v.id !== varId) return v;
        if (v.imagePreview?.startsWith('blob:')) {
          URL.revokeObjectURL(v.imagePreview);
        }
        if (!file) {
          return { ...v, imageFile: null, imagePreview: '' };
        }
        return { ...v, imageFile: file, imagePreview: URL.createObjectURL(file) };
      })
    );
  };

  const handleVariantImageRemove = (varId) => {
    setVariants((prev) =>
      prev.map((v) => {
        if (v.id !== varId) return v;
        if (v.imagePreview?.startsWith('blob:')) {
          URL.revokeObjectURL(v.imagePreview);
        }
        return { ...v, imageFile: null, imagePreview: '' };
      })
    );
  };

  const handleVariantChange = (varId, field, value) => {
    if (submitError) setSubmitError('');
    setVariants((current) => current.map((v) => (v.id === varId ? { ...v, [field]: value } : v)));
  };

  const handleVariantAttrChange = (varId, attrId, value) => {
    if (submitError) setSubmitError('');
    setVariants((current) =>
      current.map((v) => {
        if (v.id === varId) {
          return { ...v, attributes: { ...v.attributes, [attrId]: value } };
        }
        return v;
      })
    );
  };

  if (loadingDetails) {
    return <ProductFormSkeleton isEdit={isEdit} />;
  }


  return (
    <div className="product-form-page">
      {/* ── 1. Top Header & Breadcrumbs ── */}
      <div className="product-form-header">
        <div className="product-form-header__left">
          <button
            type="button"
            className="product-form-back-btn"
            onClick={handleClose}
            title="Back to products"
          >
            <ArrowBackIcon fontSize="small" />
          </button>
          <div className="product-form-header__info">
            <div className="product-form-breadcrumbs">
              <span className="clickable" onClick={() => navigate('/products', { replace: true })}>
                Products
              </span>
              <span>/</span>
              {isEdit && defaultValues?.name && (
                <>
                  <span className="clickable" onClick={() => navigate(`/products/view/${id}`, { replace: true })}>
                    {defaultValues.name}
                  </span>
                  <span>/</span>
                </>
              )}
              <span className="product-form-breadcrumbs__current">
                {isCreate ? 'Add Product' : 'Edit Product'}
              </span>
            </div>
            <h1 className="product-form-header__title">
              {isCreate ? 'Add New Product' : defaultValues?.name || 'Edit Product'}
            </h1>
          </div>
        </div>

        <div className="product-form-header__actions">
          <Button
            type="button"
            variant="outline"
            icon={<CloseIcon sx={{ fontSize: 16 }} />}
            onClick={handleClose}
            disabled={submitting}
            className="product-form-header__btn--cancel"
            responsiveCollapse
          >
            Cancel
          </Button>

          <Button
            type="submit"
            form="product-form"
            variant="primary"
            icon={<SaveIcon sx={{ fontSize: 17 }} />}
            loading={submitting}
            disabled={variants.length === 0 || duplicateVariantState.hasDuplicates}
            className="product-form-header__btn--save"
            responsiveCollapse
          >
            {isCreate ? 'Create Product' : 'Save Changes'}
          </Button>
        </div>
      </div>

      {submitError && (
        <div className="product-form-error-banner" role="alert">
          <ErrorOutlineOutlinedIcon sx={{ fontSize: 19, flexShrink: 0 }} />
          <span className="product-form-error-banner__text">{submitError}</span>
          <button
            type="button"
            className="product-form-error-banner__close"
            onClick={() => setSubmitError('')}
            aria-label="Dismiss error"
          >
            <CloseIcon sx={{ fontSize: 16 }} />
          </button>
        </div>
      )}

      {/* ── 2. Split Workspace ── */}
      <form id="product-form" onSubmit={handleSubmit(handleFormSubmit)} className="product-form-split">
        {/* ── LEFT COLUMN: Core Registry (Modular Component) ── */}
        <ProductBasicInfoForm
          register={register}
          control={control}
          errors={errors}
          categories={categories}
          brands={brands}
          imagePreview={imagePreview}
          onImageSelect={handleProductImageSelect}
          onImageRemove={handleRemoveImage}
          rules={RULES}
        />

        {/* ── RIGHT COLUMN: Interactive Matrix Studio ── */}
        <div className="product-form-right-col">
          <div className="product-form-card product-form-card--studio">
            <div className="product-matrix-header">
              <div className="product-matrix-header__left">
                <h3 className="product-matrix-title">
                  <span>Variants Studio</span>
                  <span className="product-form-card__badge">{variants.length} Active</span>
                </h3>
                <p className="product-matrix-subtitle">
                  Manage SKU codes, pricing, inventory stock, photography, and attributes in a focused workbench.
                </p>
              </div>
            </div>

            {/* Dynamic Custom Attributes Banner (Modular Component) */}
            <ProductAttributesSelector
              allAttributes={allAttributes}
              categoryAttributes={categoryAttributes}
              productAttributes={productAttributes}
              onChange={setProductAttributes}
              canCreateAttribute={canCreateAttribute}
              onCreateAttribute={handleCreateAttribute}
            />

            {/* Variants Studio: Master-Detail Split Workbench (Modular Component) */}
            <ProductVariantsStudio
              variants={variants}
              selectedVariantId={selectedVariantId}
              onSelectVariant={setSelectedVariantId}
              onAddVariant={handleAddVariant}
              onRemoveVariant={handleRemoveVariant}
              onVariantChange={handleVariantChange}
              onVariantAttrChange={handleVariantAttrChange}
              onVariantImageChange={handleVariantImageChange}
              onVariantImageRemove={handleVariantImageRemove}
              activeAttributes={activeAttributes}
              attributeValuesMap={attributeValuesMap}
              onCreateAttributeValue={handleCreateAttributeValue}
              duplicateVariantState={duplicateVariantState}
            />
          </div>
        </div>
      </form>

      {/* ── 3. Static Bottom Actions (on screens <= 576px) ── */}
      <div className="product-form-bottom-actions">
        <Button
          type="button"
          variant="outline"
          icon={<CloseIcon sx={{ fontSize: 16 }} />}
          onClick={handleClose}
          disabled={submitting}
          className="product-form-bottom-btn"
        >
          Cancel
        </Button>

        <Button
          type="submit"
          form="product-form"
          variant="primary"
          icon={<SaveIcon sx={{ fontSize: 17 }} />}
          loading={submitting}
          disabled={variants.length === 0 || duplicateVariantState.hasDuplicates}
          className="product-form-bottom-btn"
        >
          {isCreate ? 'Create Product' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
};

export default ProductFormPage;