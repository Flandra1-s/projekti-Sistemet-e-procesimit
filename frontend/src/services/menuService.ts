import api from './api';
import type { MenuItem, MenuItemCreate, MenuItemUpdate, MenuItemListResponse } from '../types/menu';

export const menuService = {
  async listMenuItems(params?: {
    category?: string;
    is_available?: boolean;
    page?: number;
    page_size?: number;
  }): Promise<MenuItemListResponse> {
    const response = await api.get<MenuItemListResponse>('/menu-items', { params });
    return response.data;
  },

  async getMenuItem(id: number): Promise<MenuItem> {
    const response = await api.get<MenuItem>(`/menu-items/${id}`);
    return response.data;
  },

  async createMenuItem(payload: MenuItemCreate): Promise<MenuItem> {
    const response = await api.post<MenuItem>('/menu-items', payload);
    return response.data;
  },

  async updateMenuItem(id: number, payload: MenuItemUpdate): Promise<MenuItem> {
    const response = await api.put<MenuItem>(`/menu-items/${id}`, payload);
    return response.data;
  },

  async deleteMenuItem(id: number): Promise<void> {
    await api.delete(`/menu-items/${id}`);
  },

  async uploadMenuItemImage(id: number, file: File): Promise<MenuItem> {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post<MenuItem>(
      `/menu-items/${id}/image`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },
};

