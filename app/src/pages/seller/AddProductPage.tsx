import { useState, useEffect, useRef } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Upload,
  X,
  Loader2,
  CheckCircle2,
  ImagePlus,
  GripVertical,
  Star,
  AlertCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { createProduct, updateProduct, getSellerProductById } from '@/lib/services/productService';
import { getCategories } from '@/lib/services/categoryService';
import { uploadMultipleImages } from '@/lib/services/uploadService';

/* ── Types ── */
interface ProductImage {
  url: string;
  filename?: string;
  isNew?: boolean;       // newly uploaded (File object pending)
  file?: File;           // raw file for preview before upload
  uploading?: boolean;
}

const SellerAddProductPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(isEditMode);
  const [categories, setCategories] = useState<any[]>([]);

  /* ── Images state ── */
  const [images, setImages] = useState<ProductImage[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  /* ── Form state ── */
  const [form, setForm] = useState({
    name: '',
    sku: '',
    shortDescription: '',
    description: '',
    category: '',
    basePrice: '',
    compareAtPrice: '',
    costPrice: '',
    quantity: '',
    lowStockThreshold: '10',
    status: 'draft',
    featured: false,
    trending: false,
    taxable: true,
    trackInventory: true,
    allowBackorders: false,
    weight: '',
    length: '',
    width: '',
    height: '',
  });

  /* ── Load categories ── */
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await getCategories();
        setCategories(res.data?.categories || res.categories || []);
      } catch {
        // silent — categories won't be pre-selected
      }
    };
    fetchCategories();
  }, []);

  /* ── Load existing product in edit mode ── */
  useEffect(() => {
    if (!isEditMode || !id) return;

    const fetchProduct = async () => {
      setIsLoading(true);
      try {
        const res = await getSellerProductById(id);
        if (res.success && res.data?.product) {
          const p = res.data.product;

          setForm({
            name: p.name || '',
            sku: p.sku || '',
            shortDescription: p.shortDescription || '',
            description: p.description || '',
            category: p.category?._id || p.category || '',
            basePrice: String(p.basePrice || ''),
            compareAtPrice: String(p.compareAtPrice || ''),
            costPrice: String(p.costPrice || ''),
            quantity: String(p.inventory?.available || ''),
            lowStockThreshold: String(p.inventory?.lowStockThreshold || '10'),
            status: p.status || 'draft',
            featured: p.featured || false,
            trending: p.trending || false,
            taxable: p.taxable !== false,
            trackInventory: p.inventory?.trackInventory !== false,
            allowBackorders: p.inventory?.allowBackorders || false,
            weight: String(p.shipping?.weight || ''),
            length: String(p.shipping?.dimensions?.length || ''),
            width: String(p.shipping?.dimensions?.width || ''),
            height: String(p.shipping?.dimensions?.height || ''),
          });

          // Pre-load existing images
          if (p.images?.length) {
            setImages(p.images.map((img: any) => ({
              url: img.url,
              filename: img.filename || img.url?.split('/').pop(),
              isNew: false,
            })));
          }
        } else {
          toast.error('Product not found');
          navigate('/seller/products');
        }
      } catch {
        toast.error('Failed to load product data');
        navigate('/seller/products');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProduct();
  }, [id, isEditMode, navigate]);

  /* ── Image handlers ── */
  const processFiles = async (files: FileList | File[]) => {
    const fileArr = Array.from(files).filter(f => f.type.startsWith('image/'));
    if (!fileArr.length) {
      toast.error('Please select image files only');
      return;
    }
    if (images.length + fileArr.length > 10) {
      toast.error('Maximum 10 images allowed');
      return;
    }

    // Show local previews immediately
    const previews: ProductImage[] = fileArr.map(file => ({
      url: URL.createObjectURL(file),
      file,
      isNew: true,
      uploading: true,
    }));
    setImages(prev => [...prev, ...previews]);
    setUploadingImages(true);

    try {
      const res = await uploadMultipleImages(fileArr);
      const uploaded: { url: string; filename: string }[] = res.data?.images || [];

      // Replace previews with real URLs
      setImages(prev => {
        const stable = prev.filter(img => !img.uploading);
        const fresh = uploaded.map(u => ({ url: u.url, filename: u.filename, isNew: true }));
        return [...stable, ...fresh];
      });
      toast.success(`${uploaded.length} image${uploaded.length > 1 ? 's' : ''} uploaded`);
    } catch {
      // Remove failed previews
      setImages(prev => prev.filter(img => !img.uploading));
      toast.error('Image upload failed. Please try again.');
    } finally {
      setUploadingImages(false);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) processFiles(e.target.files);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files) processFiles(e.dataTransfer.files);
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const setAsPrimary = (index: number) => {
    setImages(prev => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      return [moved, ...next];
    });
    toast.success('Primary image updated');
  };

  /* ── Form helpers ── */
  const handleChange = (field: string, value: string | boolean) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const buildPayload = () => ({
    name: form.name,
    sku: form.sku,
    shortDescription: form.shortDescription,
    description: form.description,
    category: form.category,
    basePrice: Number(form.basePrice),
    compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : undefined,
    costPrice: form.costPrice ? Number(form.costPrice) : undefined,
    status: form.status,
    featured: form.featured,
    trending: form.trending,
    taxable: form.taxable,
    images: images.filter(img => !img.uploading).map(img => ({
      url: img.url,
      filename: img.filename || '',
    })),
    inventory: {
      available: Number(form.quantity),
      lowStockThreshold: Number(form.lowStockThreshold),
      trackInventory: form.trackInventory,
      allowBackorders: form.allowBackorders,
    },
    shipping: {
      weight: form.weight ? Number(form.weight) : undefined,
      dimensions: {
        length: form.length ? Number(form.length) : undefined,
        width: form.width ? Number(form.width) : undefined,
        height: form.height ? Number(form.height) : undefined,
      },
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.basePrice) {
      toast.error('Please fill in all required fields');
      return;
    }
    if (uploadingImages) {
      toast.error('Please wait for images to finish uploading');
      return;
    }
    setIsSubmitting(true);
    try {
      if (isEditMode && id) {
        await updateProduct(id, buildPayload());
        toast.success('Product updated successfully!');
      } else {
        await createProduct(buildPayload() as any);
        toast.success('Product created successfully!');
      }
      navigate('/seller/products');
    } catch (err: any) {
      toast.error(
        err?.response?.data?.error ||
        (isEditMode ? 'Failed to update product' : 'Failed to create product')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ── Loading skeleton ── */
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-muted-foreground font-medium animate-pulse">Loading product data...</p>
      </div>
    );
  }

  /* ── Render ── */
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/seller/products">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">
            {isEditMode ? 'Edit Product' : 'Add New Product'}
          </h1>
          <p className="text-muted-foreground">
            {isEditMode ? 'Update your product listing' : 'Create a new product listing'}
          </p>
        </div>
        {isEditMode && (
          <Badge variant="outline" className="ml-auto text-xs font-semibold px-3 py-1">
            ✏️ Edit Mode
          </Badge>
        )}
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ══ Left: Main Form ══ */}
          <div className="lg:col-span-2 space-y-6">

            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Product Name *</Label>
                  <Input
                    id="name"
                    placeholder="Enter product name"
                    value={form.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="category">Category *</Label>
                    <Select value={form.category} onValueChange={(v) => handleChange('category', v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((cat: any) => (
                          <SelectItem key={cat._id || cat.id} value={cat._id || cat.id}>
                            {cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sku">SKU *</Label>
                    <Input
                      id="sku"
                      placeholder="Enter SKU"
                      value={form.sku}
                      onChange={(e) => handleChange('sku', e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="shortDesc">Short Description</Label>
                  <Input
                    id="shortDesc"
                    placeholder="Brief description (shown in listings)"
                    value={form.shortDescription}
                    onChange={(e) => handleChange('shortDescription', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Full Description *</Label>
                  <Textarea
                    id="description"
                    placeholder="Detailed product description"
                    rows={5}
                    value={form.description}
                    onChange={(e) => handleChange('description', e.target.value)}
                    required
                  />
                </div>
              </CardContent>
            </Card>

            {/* Pricing & Inventory */}
            <Card>
              <CardHeader>
                <CardTitle>Pricing &amp; Inventory</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="price">Base Price (₹) *</Label>
                    <Input
                      id="price"
                      type="number"
                      placeholder="0.00"
                      value={form.basePrice}
                      onChange={(e) => handleChange('basePrice', e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="comparePrice">Compare at Price (₹)</Label>
                    <Input
                      id="comparePrice"
                      type="number"
                      placeholder="0.00"
                      value={form.compareAtPrice}
                      onChange={(e) => handleChange('compareAtPrice', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="costPrice">Cost Price (₹)</Label>
                    <Input
                      id="costPrice"
                      type="number"
                      placeholder="0.00"
                      value={form.costPrice}
                      onChange={(e) => handleChange('costPrice', e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="quantity">Quantity *</Label>
                    <Input
                      id="quantity"
                      type="number"
                      placeholder="0"
                      value={form.quantity}
                      onChange={(e) => handleChange('quantity', e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lowStock">Low Stock Threshold</Label>
                    <Input
                      id="lowStock"
                      type="number"
                      placeholder="10"
                      value={form.lowStockThreshold}
                      onChange={(e) => handleChange('lowStockThreshold', e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="trackInventory"
                      checked={form.trackInventory}
                      onCheckedChange={(v) => handleChange('trackInventory', Boolean(v))}
                    />
                    <Label htmlFor="trackInventory">Track Inventory</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="allowBackorders"
                      checked={form.allowBackorders}
                      onCheckedChange={(v) => handleChange('allowBackorders', Boolean(v))}
                    />
                    <Label htmlFor="allowBackorders">Allow Backorders</Label>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* ══ Media / Images ══ */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Product Images</CardTitle>
                  <span className="text-xs text-muted-foreground">
                    {images.filter(i => !i.uploading).length}/10 images
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">

                {/* Existing / uploaded image grid */}
                {images.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {images.map((img, idx) => (
                      <div
                        key={idx}
                        className={`relative group rounded-xl overflow-hidden border-2 aspect-square bg-gray-50 transition-all ${idx === 0
                            ? 'border-primary ring-2 ring-primary/20'
                            : 'border-gray-200 hover:border-gray-400'
                          }`}
                      >
                        {/* Image */}
                        <img
                          src={img.url}
                          alt={`Product image ${idx + 1}`}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=300';
                          }}
                        />

                        {/* Uploading overlay */}
                        {img.uploading && (
                          <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-2">
                            <Loader2 className="w-6 h-6 text-white animate-spin" />
                            <span className="text-white text-xs font-medium">Uploading...</span>
                          </div>
                        )}

                        {/* Primary badge */}
                        {idx === 0 && !img.uploading && (
                          <div className="absolute top-1.5 left-1.5">
                            <span className="bg-primary text-primary-foreground text-[10px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-1">
                              <Star className="w-2.5 h-2.5 fill-current" /> Primary
                            </span>
                          </div>
                        )}

                        {/* Hover actions */}
                        {!img.uploading && (
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                            {idx !== 0 && (
                              <button
                                type="button"
                                title="Set as primary"
                                onClick={() => setAsPrimary(idx)}
                                className="p-1.5 bg-white rounded-full shadow-lg hover:bg-yellow-50 transition-colors"
                              >
                                <Star className="w-3.5 h-3.5 text-yellow-500" />
                              </button>
                            )}
                            <button
                              type="button"
                              title="Remove image"
                              onClick={() => removeImage(idx)}
                              className="p-1.5 bg-white rounded-full shadow-lg hover:bg-red-50 transition-colors"
                            >
                              <X className="w-3.5 h-3.5 text-red-500" />
                            </button>
                          </div>
                        )}
                      </div>
                    ))}

                    {/* Add more slot */}
                    {images.length < 10 && (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="aspect-square rounded-xl border-2 border-dashed border-gray-300 hover:border-primary hover:bg-primary/5 transition-all flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-primary"
                      >
                        <ImagePlus className="w-6 h-6" />
                        <span className="text-xs font-medium">Add more</span>
                      </button>
                    )}
                  </div>
                )}

                {/* Drop zone — shown when no images or as additional upload area */}
                {images.length === 0 && (
                  <div
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all ${dragOver
                        ? 'border-primary bg-primary/5 scale-[1.01]'
                        : 'border-gray-300 hover:border-primary hover:bg-gray-50'
                      }`}
                  >
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Upload className="w-8 h-8 text-primary" />
                    </div>
                    <p className="font-semibold text-gray-700 mb-1">
                      {dragOver ? 'Drop images here' : 'Drag & drop images here'}
                    </p>
                    <p className="text-sm text-muted-foreground mb-4">or click to browse files</p>
                    <Button variant="outline" type="button" size="sm">
                      <ImagePlus className="w-4 h-4 mr-2" />
                      Choose Images
                    </Button>
                    <p className="text-xs text-muted-foreground mt-3">
                      JPG, PNG, WEBP · Max 10MB per image · Up to 10 images
                    </p>
                  </div>
                )}

                {/* Drop zone hint when images exist */}
                {images.length > 0 && images.length < 10 && (
                  <div
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={handleDrop}
                    className={`border border-dashed rounded-lg p-3 text-center transition-all ${dragOver ? 'border-primary bg-primary/5' : 'border-gray-200'
                      }`}
                  >
                    <p className="text-xs text-muted-foreground">
                      Drag more images here, or{' '}
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="text-primary font-medium hover:underline"
                      >
                        click to upload
                      </button>
                    </p>
                  </div>
                )}

                {/* Helper tip */}
                <div className="flex items-start gap-2 text-xs text-muted-foreground bg-blue-50 rounded-lg p-3">
                  <AlertCircle className="w-3.5 h-3.5 text-blue-500 mt-0.5 flex-shrink-0" />
                  <span>
                    The <strong>first image</strong> is used as the primary product photo.
                    Hover over any image to set it as primary or remove it.
                  </span>
                </div>

                {/* Hidden file input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleFileInput}
                />
              </CardContent>
            </Card>
          </div>

          {/* ══ Right: Sidebar ══ */}
          <div className="space-y-6">

            {/* Status */}
            <Card>
              <CardHeader>
                <CardTitle>Product Status</CardTitle>
              </CardHeader>
              <CardContent>
                <Select value={form.status} onValueChange={(v) => handleChange('status', v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            {/* Settings */}
            <Card>
              <CardHeader>
                <CardTitle>Product Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="featured"
                    checked={form.featured}
                    onCheckedChange={(v) => handleChange('featured', Boolean(v))}
                  />
                  <Label htmlFor="featured">Featured Product</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="trending"
                    checked={form.trending}
                    onCheckedChange={(v) => handleChange('trending', Boolean(v))}
                  />
                  <Label htmlFor="trending">Trending</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="taxable"
                    checked={form.taxable}
                    onCheckedChange={(v) => handleChange('taxable', Boolean(v))}
                  />
                  <Label htmlFor="taxable">Taxable Product</Label>
                </div>
              </CardContent>
            </Card>

            {/* Shipping */}
            <Card>
              <CardHeader>
                <CardTitle>Shipping</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="weight">Weight (kg)</Label>
                  <Input
                    id="weight"
                    type="number"
                    placeholder="0.00"
                    value={form.weight}
                    onChange={(e) => handleChange('weight', e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-2">
                    <Label htmlFor="length">L (cm)</Label>
                    <Input
                      id="length"
                      type="number"
                      placeholder="L"
                      value={form.length}
                      onChange={(e) => handleChange('length', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="width">W (cm)</Label>
                    <Input
                      id="width"
                      type="number"
                      placeholder="W"
                      value={form.width}
                      onChange={(e) => handleChange('width', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="height">H (cm)</Label>
                    <Input
                      id="height"
                      type="number"
                      placeholder="H"
                      value={form.height}
                      onChange={(e) => handleChange('height', e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <Button
                type="submit"
                className="flex-1 gap-2"
                disabled={isSubmitting || uploadingImages}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {isEditMode ? 'Updating...' : 'Saving...'}
                  </>
                ) : uploadingImages ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Uploading images...
                  </>
                ) : (
                  <>
                    {isEditMode ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                    {isEditMode ? 'Update Product' : 'Save Product'}
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                type="button"
                onClick={() => navigate('/seller/products')}
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default SellerAddProductPage;
