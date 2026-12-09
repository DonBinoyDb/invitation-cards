import React, { useState } from 'react';
import { useProducts } from '../../context/ProductContext';
import type { Product } from '../../data/products';
import { products as initialProducts } from '../../data/products';
import { compressImageToBlob } from '../../utils/imageCompressor';
import { supabase } from '../../lib/supabaseClient';
import { Plus, X, Upload, Box, DollarSign, Tag, Search, FileText, Package, Eye, EyeOff, Edit, Trash2, Layers, AlertCircle } from 'lucide-react';

const ManageProducts = () => {
  const { productsList, categories, addProduct, updateProduct, toggleVisibility, deleteProduct, addCategory, removeCategory } = useProducts();
  const [isAdding, setIsAdding] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | 'visible' | 'hidden'>('all');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [saveMessage, setSaveMessage] = useState({ text: '', type: '' });
  
  // Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>(categories[0] || 'Wedding');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [gallery, setGallery] = useState<string[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [size, setSize] = useState('Standard');
  const [material, setMaterial] = useState('Premium Cardstock');
  const [includes, setIncludes] = useState('Main card and envelope');
  const [tags, setTags] = useState<string[]>([]);

  // Category Management State
  const [newCategoryName, setNewCategoryName] = useState('');
  const [isManagingCategories, setIsManagingCategories] = useState(false);

  const openEditModal = (product: Product) => {
    setEditingProductId(product.id);
    setTitle(product.title);
    setCategory(product.category);
    setPrice(product.price.toString());
    setDescription(product.description);
    setImage(product.image);
    setGallery(product.gallery || (product.image ? [product.image] : []));
    setSize(product.details.size);
    setMaterial(product.details.material);
    setIncludes(product.details.includes);
    setTags(product.details.tags || []);
    setIsAdding(true);
  };

  const closeForm = () => {
    setIsAdding(false);
    setEditingProductId(null);
    setTitle('');
    setPrice('');
    setDescription('');
    setImage('');
    setGallery([]);
    setUploadError(null);
    setCategory(categories[0] || 'Wedding');
    setTags([]);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setUploadError("Primary image is too large. Please upload an image smaller than 5MB.");
        return;
      }
      try {
        const compressedBlob = await compressImageToBlob(file, 1200, 1200, 0.8);
        const fileName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}.webp`;
        
        const { data, error } = await supabase.storage
          .from('products')
          .upload(fileName, compressedBlob, { contentType: 'image/webp' });

        if (error) throw error;

        const { data: publicUrlData } = supabase.storage
          .from('products')
          .getPublicUrl(data.path);

        setImage(publicUrlData.publicUrl);
        if (gallery.length === 0) {
          setGallery([publicUrlData.publicUrl]);
        }
      } catch (error) {
        console.error("Failed to upload primary image:", error);
        setUploadError("Failed to upload the primary image. Please try a different file.");
      }
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const files = e.target.files;
    if (files) {
      const validFiles = Array.from(files).filter(f => f.size <= 5 * 1024 * 1024);
      if (validFiles.length < files.length) {
        setUploadError("Some images were skipped because they exceed the 5MB size limit.");
      }

      const uploadedUrls = await Promise.all(
        validFiles.map(async (file) => {
          try {
            const compressedBlob = await compressImageToBlob(file, 1200, 1200, 0.8);
            const fileName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}.webp`;
            
            const { data, error } = await supabase.storage
              .from('products')
              .upload(fileName, compressedBlob, { contentType: 'image/webp' });
              
            if (error) throw error;
            
            const { data: publicUrlData } = supabase.storage
              .from('products')
              .getPublicUrl(data.path);
              
            return publicUrlData.publicUrl;
          } catch (err) {
            console.error("Failed to upload gallery image:", err);
            return null;
          }
        })
      );
      
      const validImages = uploadedUrls.filter(url => url !== null) as string[];
      if (validImages.length < validFiles.length) {
        setUploadError(prev => prev ? prev + " Additionally, some images failed to process." : "Some images failed to process. Please try different files.");
      }

      if (validImages.length > 0) {
        setGallery(prev => [...prev, ...validImages]);
      }
    }
  };

  const removeGalleryImage = (index: number) => {
    setGallery(prev => prev.filter((_, i) => i !== index));
  };

  const handleDeleteClick = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setProductToDelete(id);
  };

  const confirmDelete = () => {
    if (productToDelete) {
      deleteProduct(productToDelete);
      setProductToDelete(null);
    }
  };

  const cancelDelete = () => {
    setProductToDelete(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !price || !category) {
      setSaveMessage({ text: 'Please fill out all required fields.', type: 'error' });
      setTimeout(() => setSaveMessage({ text: '', type: '' }), 3000);
      return;
    }

    try {
      if (editingProductId) {
        updateProduct(editingProductId, {
        title,
        category,
        price: Math.max(0, parseInt(price) || 0),
        image,
        gallery: gallery.length > 0 ? gallery : (image ? [image] : []),
        description,
        details: { size, material, includes, tags }
      });
    } else {
      const newProduct: Product = {
        id: title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now(),
        title,
        category,
        price: Math.max(0, parseInt(price) || 0),
        image: image || 'https://images.unsplash.com/photo-1596443686812-2f45229eebc3?q=80&w=600&auto=format&fit=crop',
        gallery: gallery.length > 0 ? gallery : (image ? [image] : ['https://images.unsplash.com/photo-1596443686812-2f45229eebc3?q=80&w=600&auto=format&fit=crop']),
        description,
        details: { size, material, includes, tags }
      };
      addProduct(newProduct);
    }
    closeForm();
    setSaveMessage({ text: 'Product Saved Successfully!', type: 'success' });
    setTimeout(() => setSaveMessage({ text: '', type: '' }), 3000);
    } catch (err) {
      setSaveMessage({ text: 'Failed to save product. Please try again.', type: 'error' });
      setTimeout(() => setSaveMessage({ text: '', type: '' }), 3000);
    }
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCategoryName.trim()) {
      addCategory(newCategoryName.trim());
      setNewCategoryName('');
    }
  };

  const visibleCount = productsList.filter(product => !product.hidden).length;
  const visibilityTabs = [
    { value: 'all', label: 'All products', count: productsList.length },
    { value: 'visible', label: 'Visible', count: visibleCount },
    { value: 'hidden', label: 'Hidden', count: productsList.length - visibleCount },
  ] as const;
  const catalogCategories = [...new Set([...categories, ...productsList.map(product => product.category)])];
  const selectedCategory = catalogCategories.includes(categoryFilter) ? categoryFilter : '';
  const query = searchQuery.trim().toLowerCase();
  const filteredProducts = productsList.filter(product =>
    (product.title.toLowerCase().includes(query) || product.category.toLowerCase().includes(query)) &&
    (!selectedCategory || product.category === selectedCategory) &&
    (visibilityFilter === 'all' || (visibilityFilter === 'hidden' ? product.hidden : !product.hidden))
  );

  return (
    <div className="space-y-8">
      {saveMessage.text && (
        <div role="status" className={`p-4 rounded-xl shadow-sm border font-bold text-sm flex items-center justify-center animate-fade-in-up ${saveMessage.type === 'success' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
          {saveMessage.text}
        </div>
      )}
      <div className="admin-inventory-heading">
        <div>
          <h2>Inventory Directory</h2>
          <p>Manage invitations, pricing, and storefront visibility.</p>
        </div>
        <div className="admin-inventory-actions">
          <button 
            onClick={() => setIsManagingCategories(!isManagingCategories)}
            className="admin-control"
            aria-expanded={isManagingCategories}
          >
            <Layers size={16} /> Categories
          </button>
          <button 
            onClick={() => {
              if (isAdding) closeForm();
              else { setIsAdding(true); setEditingProductId(null); }
            }}
            className={`admin-control ${
              isAdding && !editingProductId ? 'admin-control-cancel' : 'admin-control-primary'
            }`}
          >
            {isAdding && !editingProductId ? <><X size={16} /> Cancel</> : <><Plus size={16} /> Add Product</>}
          </button>
        </div>
      </div>

      {/* Category Management Area */}
      {isManagingCategories && (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden animate-fade-in-up p-6">
          <h4 className="font-bold text-gray-800 uppercase tracking-wider text-sm flex items-center gap-2 mb-6">
            <Layers size={18} className="text-brand-dark" /> Manage Categories
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <form onSubmit={handleAddCategory} className="flex gap-3">
                <input 
                  type="text" 
                  value={newCategoryName}
                  onChange={e => setNewCategoryName(e.target.value)}
                  placeholder="New category name..."
                  className="flex-1 p-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-dark/20"
                />
                <button type="submit" className="bg-brand-dark text-white font-bold text-xs px-6 py-3 uppercase rounded-lg hover:bg-black transition-colors">
                  Add
                </button>
              </form>
            </div>
            <div>
              <ul className="space-y-2 max-h-[200px] overflow-y-auto pr-2">
                {categories.map(c => (
                  <li key={c} className="flex justify-between items-center p-3 bg-gray-50 border border-gray-100 rounded-lg">
                    <span className="font-medium text-sm text-gray-800">{c}</span>
                    <button onClick={() => removeCategory(c)} className="text-gray-400 hover:text-red-500 transition-colors p-1">
                      <Trash2 size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Product Form Modal (Add/Edit) */}
      {isAdding && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden my-8 relative animate-fade-in-up">
            <div className="bg-gray-50 px-8 py-5 border-b border-gray-100 flex justify-between items-center sticky top-0 z-10">
              <h4 className="font-bold text-gray-800 uppercase tracking-wider text-sm flex items-center gap-2">
                {editingProductId ? <Edit size={18} className="text-brand-dark"/> : <Box size={18} className="text-brand-dark" />} 
                {editingProductId ? 'Edit Product' : 'Create New Product'}
              </h4>
              <button onClick={closeForm} className="text-gray-400 hover:text-red-500 bg-white p-2 rounded-full shadow-sm">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="flex flex-col max-h-[70vh]">
              <div className="p-8 overflow-y-auto flex-1">
                {uploadError && (
                  <div className="mb-6 bg-red-50 text-red-600 p-4 rounded-lg text-sm font-bold border border-red-100 flex items-center gap-3 animate-fade-in-up">
                    <AlertCircle size={20} className="shrink-0" /> 
                    <p>{uploadError}</p>
                  </div>
                )}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Image Upload Area */}
                <div className="lg:col-span-1 space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Primary Image</label>
                    <div className="border-2 border-dashed border-gray-300 rounded-xl bg-gray-50 flex flex-col items-center justify-center p-6 text-center cursor-pointer hover:bg-gray-100 hover:border-gray-400 transition-all relative overflow-hidden group aspect-[3/4]">
                      <input type="file" accept="image/*" onChange={handleImageUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                      {image ? (
                        <img src={image} alt="Preview" className="absolute inset-0 w-full h-full object-cover" />
                      ) : (
                        <>
                          <Upload size={32} className="text-gray-400 mb-3 group-hover:text-brand-dark transition-colors" />
                          <p className="text-sm font-medium text-gray-600">Primary Image</p>
                        </>
                      )}
                      {image && (
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <p className="text-white font-bold text-sm tracking-wider uppercase flex items-center gap-2"><Upload size={16} /> Change</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Gallery Images</label>
                    <div className="grid grid-cols-3 gap-2">
                      {gallery.map((img, idx) => (
                        <div key={idx} className="aspect-square relative rounded-lg overflow-hidden border border-gray-200 group">
                          <img src={img} alt={`Gallery ${idx}`} className="w-full h-full object-cover" />
                          <button 
                            type="button" 
                            onClick={() => removeGalleryImage(idx)}
                            className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))}
                      <div className="aspect-square rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center relative hover:bg-gray-100 transition-colors cursor-pointer">
                        <input type="file" accept="image/*" multiple onChange={handleGalleryUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                        <Plus size={20} className="text-gray-400" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Form Fields */}
                <div className="lg:col-span-2 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1"><Tag size={14} /> Title</label>
                      <input required type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Royal Emerald Suite" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-dark/20 focus:border-brand-dark transition-all" />
                    </div>
                    
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1"><DollarSign size={14} /> Price for 50 pieces (₹)</label>
                      <input required type="number" min="0" value={price} onChange={e => setPrice(e.target.value)} placeholder="0.00" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-dark/20 focus:border-brand-dark transition-all" />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1"><Box size={14} /> Category</label>
                      <select value={category} onChange={e => setCategory(e.target.value)} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-dark/20 focus:border-brand-dark transition-all appearance-none cursor-pointer">
                        {categories.map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1"><FileText size={14} /> Description</label>
                      <textarea required value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe the product details..." className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-dark/20 focus:border-brand-dark transition-all resize-none" rows={3}></textarea>
                    </div>

                    <div className="md:col-span-2 pt-4 border-t border-gray-100">
                      <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-3">Tags (Used for Homepage Filtering)</label>
                      <div className="flex flex-wrap gap-2">
                        {['Featured', 'New Arrival', 'Classic', 'Modern', 'Minimal', 'Floral', 'Geometric'].map(tag => (
                          <button
                            type="button"
                            key={tag}
                            onClick={() => {
                              if (tags.includes(tag)) {
                                setTags(tags.filter(t => t !== tag));
                              } else {
                                setTags([...tags, tag]);
                              }
                            }}
                            className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-colors border ${tags.includes(tag) ? 'bg-brand-dark text-white border-brand-dark' : 'bg-white text-gray-500 border-gray-200 hover:border-brand-dark'}`}
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-gray-100">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Dimensions (Size)</label>
                        <input required type="text" value={size} onChange={e => setSize(e.target.value)} placeholder="e.g. Standard" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-dark/20 focus:border-brand-dark transition-all text-sm" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Paper & Material</label>
                        <input required type="text" value={material} onChange={e => setMaterial(e.target.value)} placeholder="e.g. Premium Cardstock" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-dark/20 focus:border-brand-dark transition-all text-sm" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">What's Included</label>
                        <input required type="text" value={includes} onChange={e => setIncludes(e.target.value)} placeholder="e.g. Main card and envelope" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-dark/20 focus:border-brand-dark transition-all text-sm" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              </div>
              <div className="bg-gray-50 px-8 py-5 border-t border-gray-100 flex justify-between items-center sticky bottom-0 z-10">
                <div>
                  {editingProductId && !initialProducts.some(p => p.id === editingProductId) && (
                    <button 
                      type="button" 
                      onClick={() => {
                        closeForm();
                        setProductToDelete(editingProductId);
                      }} 
                      className="px-6 py-3 font-bold text-xs uppercase tracking-widest text-red-500 hover:text-red-700 transition-colors flex items-center gap-2"
                    >
                      <Trash2 size={16} /> Delete Product
                    </button>
                  )}
                </div>
                <div className="flex gap-4">
                  <button type="button" onClick={closeForm} className="px-6 py-3 font-bold text-xs uppercase tracking-widest text-gray-500 hover:text-gray-800 transition-colors">
                    Cancel
                  </button>
                  <button type="submit" className="bg-brand-dark text-white font-bold text-xs px-8 py-3 uppercase tracking-widest hover:bg-black transition-colors rounded-lg shadow-md flex items-center gap-2">
                    {editingProductId ? <><Edit size={16}/> Save Changes</> : <><Plus size={16} /> Save Product</>}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      <section className="admin-catalog" aria-label="Inventory">
        <div className="admin-catalog-tabs" role="group" aria-label="Filter by storefront visibility">
          {visibilityTabs.map(tab => (
            <button key={tab.value} type="button" aria-pressed={visibilityFilter === tab.value}
              onClick={() => setVisibilityFilter(tab.value)}>
              {tab.label} <span>{tab.count}</span>
            </button>
          ))}
        </div>
        <div className="admin-catalog-toolbar">
          <div className="admin-catalog-search">
            <Search size={17} aria-hidden="true" />
            <input type="search" aria-label="Search inventory" placeholder="Search products..."
              value={searchQuery} onChange={event => setSearchQuery(event.target.value)} />
          </div>
          <select aria-label="Filter by category" value={selectedCategory}
            onChange={event => setCategoryFilter(event.target.value)}>
            <option value="">All categories</option>
            {catalogCategories.map(name => <option key={name} value={name}>{name}</option>)}
          </select>
          <p className="admin-result-count" role="status">{filteredProducts.length} items</p>
        </div>
        {filteredProducts.length === 0 ? (
          <div className="admin-catalog-empty">
            <Package size={30} aria-hidden="true" />
            <p>No products match your filters.</p>
          </div>
        ) : (
          <div className="admin-table-scroll" tabIndex={0} role="region" aria-label="Product list">
            <table className="admin-product-table">
              <thead>
                <tr>
                  <th scope="col">Product</th>
                  <th scope="col">Category</th>
                  <th scope="col">Price</th>
                  <th scope="col">Visibility</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map(product => (
                  <tr key={product.id}>
                    <th scope="row">
                      <button type="button" className="admin-product-name" onClick={() => openEditModal(product)}>
                        <img src={product.image} alt="" loading="lazy" decoding="async" />
                        <span>{product.title}</span>
                      </button>
                    </th>
                    <td>{product.category}</td>
                    <td>?{product.price.toLocaleString('en-IN')}</td>
                    <td>
                      <span className="admin-product-status" data-hidden={Boolean(product.hidden)}>
                        {product.hidden ? 'Hidden' : 'Visible'}
                      </span>
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <button type="button" title="Edit product" aria-label={`Edit ${product.title}`}
                          onClick={() => openEditModal(product)}><Edit size={15} /></button>
                        <button type="button" title={product.hidden ? 'Unhide product' : 'Hide product'}
                          aria-label={`${product.hidden ? 'Unhide' : 'Hide'} ${product.title}`}
                          onClick={() => toggleVisibility(product.id)}>
                          {product.hidden ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                        <button type="button" className="admin-delete-action"
                          disabled={initialProducts.some(entry => entry.id === product.id)}
                          title={initialProducts.some(entry => entry.id === product.id) ? 'Base catalog products can only be hidden' : 'Delete product'}
                          aria-label={`Delete ${product.title}`}
                          onClick={event => handleDeleteClick(event, product.id)}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Delete Confirmation Modal */}
      {productToDelete && (
        <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-sm w-full rounded-2xl shadow-2xl p-8 animate-fade-in-up text-center">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle size={32} />
            </div>
            <h3 className="text-xl font-black text-gray-800 mb-2">Delete Product</h3>
            <p className="text-sm text-gray-500 mb-8">
              Are you sure you want to delete this product? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button 
                onClick={cancelDelete}
                className="flex-1 px-4 py-3 font-bold text-xs uppercase tracking-widest bg-gray-100 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={confirmDelete}
                className="flex-1 px-4 py-3 font-bold text-xs uppercase tracking-widest bg-red-500 text-white hover:bg-red-600 rounded-lg transition-colors shadow-md"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageProducts;
