import { useState, FormEvent, useRef, useEffect } from 'react';
import Input from '../ui/Input';
import Button from '../ui/Button';
import type { MenuItem, MenuItemCreate, MenuItemUpdate } from '../../types/menu';

interface MenuItemFormProps {
  item?: MenuItem | null;
  onSubmit: (data: MenuItemCreate | MenuItemUpdate, imageFile?: File) => void;
  onCancel: () => void;
  isLoading?: boolean;
  existingItems?: MenuItem[]; // For client-side duplicate check
  error?: string | null; // Error message from parent (e.g., 409 conflict)
}

export default function MenuItemForm({
  item,
  onSubmit,
  onCancel,
  isLoading = false,
  existingItems = [],
  error = null,
}: MenuItemFormProps) {
  const [formData, setFormData] = useState({
    name: item?.name || '',
    category: item?.category || '',
    description: item?.description || '',
    price: item?.price || '',
    is_available: item?.is_available ?? true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(
    item?.image_url ? (item.image_url.startsWith('/static') 
      ? `${import.meta.env.VITE_API_URL || 'http://localhost:8000'}${item.image_url}`
      : item.image_url) : null
  );
  const fileInputRef = useRef<HTMLInputElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    const trimmedName = formData.name.trim();
    if (!trimmedName) {
      newErrors.name = 'Name is required';
    } else {
      // Client-side duplicate check (only for create, not edit)
      if (!item && existingItems.length > 0) {
        const duplicate = existingItems.find(
          (existing) => existing.name.toLowerCase() === trimmedName.toLowerCase()
        );
        if (duplicate) {
          newErrors.name = 'An item with this name already exists';
        }
      }
    }
    
    if (!formData.category.trim()) {
      newErrors.category = 'Category is required';
    }
    if (!formData.price.trim()) {
      newErrors.price = 'Price is required';
    } else {
      const priceNum = parseFloat(formData.price);
      if (isNaN(priceNum) || priceNum <= 0) {
        newErrors.price = 'Price must be greater than zero';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  // Handle error prop from parent (e.g., 409 conflict)
  useEffect(() => {
    if (error) {
      const errorStr = typeof error === 'string' ? error : (error.message || String(error));
      if (errorStr.includes('already exists') || errorStr.includes('MENU_ITEM_EXISTS')) {
        // Focus name input and show error
        setTimeout(() => {
          nameInputRef.current?.focus();
          setErrors((prev) => ({ ...prev, name: 'This menu item already exists. Please choose another name.' }));
        }, 100);
      }
    }
  }, [error]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        setErrors({ ...errors, image: 'Invalid file type. Allowed: JPG, PNG, WEBP' });
        return;
      }
      
      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        setErrors({ ...errors, image: 'File size exceeds 5MB limit' });
        return;
      }
      
      setSelectedImage(file);
      setErrors({ ...errors, image: undefined });
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    // Normalize input before sending (trim all fields)
    const payload: MenuItemCreate | MenuItemUpdate = {
      name: formData.name.trim(),
      category: formData.category.trim(),
      description: formData.description.trim() || null,
      price: formData.price.trim(), // Ensure price is string
      is_available: formData.is_available,
    };

    onSubmit(payload, selectedImage || undefined);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Input
          ref={nameInputRef}
          label="Name"
          value={formData.name}
          onChange={(e) => {
            setFormData({ ...formData, name: e.target.value });
            // Clear name error when user types
            if (errors.name) {
              setErrors({ ...errors, name: '' });
            }
          }}
          error={errors.name}
          required
          disabled={isLoading}
        />
        <p className="mt-1 text-xs text-gray-500">Name must be unique.</p>
      </div>
      <Input
        label="Category"
        value={formData.category}
        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
        error={errors.category}
        required
        placeholder="e.g. Coffee, Tea, Dessert"
      />
      <Input
        label="Description"
        value={formData.description}
        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
        error={errors.description}
      />
      <Input
        label="Price"
        type="number"
        step="0.01"
        min="0.01"
        value={formData.price}
        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
        error={errors.price}
        required
      />
      {/* Image Upload Section */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">Image</label>
        
        {/* Current Image Preview */}
        {imagePreview && !selectedImage && (
          <div className="mb-2">
            <p className="text-xs text-gray-500 mb-1">Current image:</p>
            <img
              src={imagePreview}
              alt="Current"
              className="w-32 h-32 object-cover rounded border border-gray-300"
            />
          </div>
        )}
        
        {/* New Image Preview */}
        {selectedImage && (
          <div className="mb-2">
            <p className="text-xs text-gray-500 mb-1">New image:</p>
            <img
              src={imagePreview || ''}
              alt="Preview"
              className="w-32 h-32 object-cover rounded border border-gray-300"
            />
          </div>
        )}
        
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp"
          onChange={handleImageChange}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
        />
        {errors.image && (
          <p className="text-sm text-red-600">{errors.image}</p>
        )}
        <p className="text-xs text-gray-500">
          Allowed: JPG, PNG, WEBP (max 5MB)
        </p>
      </div>

      <div className="flex items-center">
        <input
          type="checkbox"
          id="is_available"
          checked={formData.is_available}
          onChange={(e) => setFormData({ ...formData, is_available: e.target.checked })}
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        />
        <label htmlFor="is_available" className="ml-2 block text-sm text-gray-900">
          Available
        </label>
      </div>
      <div className="flex justify-end space-x-2 pt-4">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={isLoading}>
          {isLoading ? 'Creating...' : (item ? 'Update' : 'Create')}
        </Button>
      </div>
    </form>
  );
}

