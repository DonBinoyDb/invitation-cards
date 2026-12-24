import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Product } from '../data/products';
import { products as initialProducts } from '../data/products';
import { supabase } from '../lib/supabaseClient';

interface ProductContextType {
  productsList: Product[];
  categories: string[];
  addProduct: (product: Product) => Promise<void>;
  updateProduct: (id: string, updates: Partial<Product>) => Promise<void>;
  toggleVisibility: (id: string) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  addCategory: (category: string) => Promise<void>;
  removeCategory: (category: string) => Promise<void>;
  isLoading: boolean;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export const ProductProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [productsList, setProductsList] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCategories = async () => {
    const { data, error } = await supabase.from('categories').select('name');
    if (!error && data) {
      setCategories(data.map(c => c.name));
    } else {
      console.error("Failed to fetch categories", error);
    }
  };

  const fetchProducts = async () => {
    const { data, error } = await supabase.from('products').select('*');
    
    if (error) {
      console.error("Failed to fetch products", error);
      // Fallback to initial products if DB fails
      setProductsList([...initialProducts]);
      return;
    }

    const dbProducts = (data || []) as Product[];
    
    // Merge hardcoded initialProducts with dbProducts
    // dbProducts override initialProducts if they have the same ID
    const mergedProducts = [...initialProducts];
    
    for (const dbP of dbProducts) {
      const index = mergedProducts.findIndex(p => p.id === dbP.id);
      if (index !== -1) {
         const local = mergedProducts[index];
         // Retire only the two saved galleries that predate the renamed cards.
         // Keep other database fields and allow subsequent gallery uploads.
         const legacyHydrangea = dbP.id === 'hydrangea-bliss'
           && dbP.image.startsWith('data:image/webp;base64,UklGRqZFAQB')
           && dbP.gallery?.length === 3
           && dbP.gallery[0].startsWith('data:image/webp;base64,UklGRmJ1AQB')
           && dbP.gallery[1].startsWith('data:image/webp;base64,UklGRoRUAgB')
           && dbP.gallery[2] === dbP.image;
         const legacyMarble = dbP.id === 'serene-marble'
           && dbP.image === local.image
           && dbP.gallery?.length === 2
           && dbP.gallery.every((url, i) => url === local.gallery[i + 1]);
         mergedProducts[index] = legacyHydrangea || legacyMarble
           ? { ...dbP, image: local.image, gallery: local.gallery }
           : dbP;
      } else {
         mergedProducts.unshift(dbP); // New product from DB, add to top
      }
    }
    
    setProductsList(mergedProducts);
  };

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await fetchCategories();
      await fetchProducts();
      setIsLoading(false);
    };
    loadData();
  }, []);

  const addProduct = async (product: Product) => {
    // Optimistic UI update
    setProductsList(prev => [product, ...prev]);
    
    const { error } = await supabase.from('products').insert({
      id: product.id,
      title: product.title,
      category: product.category,
      price: product.price,
      image: product.image,
      gallery: product.gallery,
      description: product.description,
      details: product.details,
      hidden: product.hidden || false
    });

    if (error) {
      console.error("Failed to add product", error);
      await fetchProducts(); // Revert on failure
    }
  };

  const updateProduct = async (id: string, updates: Partial<Product>) => {
    const existingProduct = productsList.find(p => p.id === id);
    if (!existingProduct) return;
    
    const updatedProduct = { ...existingProduct, ...updates };

    // Optimistic UI update
    setProductsList(prev => prev.map(p => p.id === id ? updatedProduct : p));
    
    // Upsert to DB: If it's a hardcoded product being edited for the first time, it inserts. Otherwise updates.
    const { error } = await supabase.from('products').upsert({
      id: updatedProduct.id,
      title: updatedProduct.title,
      category: updatedProduct.category,
      price: updatedProduct.price,
      image: updatedProduct.image,
      gallery: updatedProduct.gallery,
      description: updatedProduct.description,
      details: updatedProduct.details,
      hidden: updatedProduct.hidden || false
    });

    if (error) {
      console.error("Failed to update product", error);
      await fetchProducts(); // Revert on failure
    }
  };

  const toggleVisibility = async (id: string) => {
    const product = productsList.find(p => p.id === id);
    if (!product) return;
    
    const newHiddenStatus = !product.hidden;
    const updatedProduct = { ...product, hidden: newHiddenStatus };
    
    // Optimistic UI update
    setProductsList(prev => prev.map(p => p.id === id ? updatedProduct : p));

    // Upsert to ensure hardcoded products can be hidden and saved to DB
    const { error } = await supabase.from('products').upsert({
      id: updatedProduct.id,
      title: updatedProduct.title,
      category: updatedProduct.category,
      price: updatedProduct.price,
      image: updatedProduct.image,
      gallery: updatedProduct.gallery,
      description: updatedProduct.description,
      details: updatedProduct.details,
      hidden: updatedProduct.hidden
    });

    if (error) {
      console.error("Failed to toggle visibility", error);
      await fetchProducts(); // Revert on failure
    }
  };

  const deleteProduct = async (id: string) => {
    const isHardcoded = initialProducts.some(p => p.id === id);
    if (isHardcoded) {
      console.error("Cannot delete a hardcoded product.");
      return;
    }
    
    // Optimistic UI update
    setProductsList(prev => prev.filter(p => p.id !== id));

    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) {
      console.error("Failed to delete product", error);
      await fetchProducts(); // Revert on failure
    }
  };

  const addCategory = async (category: string) => {
    if (categories.includes(category)) return;

    // Optimistic UI update
    setCategories(prev => [...prev, category]);

    const { error } = await supabase.from('categories').insert({ name: category });
    if (error) {
      console.error("Failed to add category", error);
      await fetchCategories(); // Revert on failure
    }
  };

  const removeCategory = async (category: string) => {
    const remainingCategories = categories.filter(c => c !== category);
    const fallbackCategory = remainingCategories.length > 0 ? remainingCategories[0] : 'Uncategorized';

    // Optimistic UI update
    setCategories(remainingCategories);
    setProductsList(prev => prev.map(p => 
      p.category === category ? { ...p, category: fallbackCategory } : p
    ));

    // Update products in DB first
    await supabase.from('products').update({ category: fallbackCategory }).eq('category', category);

    const { error } = await supabase.from('categories').delete().eq('name', category);
    if (error) {
      console.error("Failed to remove category", error);
      await fetchCategories(); // Revert on failure
      await fetchProducts();
    }
  };

  return (
    <ProductContext.Provider value={{ productsList, categories, addProduct, updateProduct, toggleVisibility, deleteProduct, addCategory, removeCategory, isLoading }}>
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = () => {
  const context = useContext(ProductContext);
  if (context === undefined) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
};
