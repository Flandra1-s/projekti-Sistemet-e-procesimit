import { useState } from 'react';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';

interface MenuFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedCategory: string;
  onCategoryChange: (value: string) => void;
  availabilityFilter: 'all' | 'available' | 'unavailable';
  onAvailabilityChange: (value: 'all' | 'available' | 'unavailable') => void;
  priceMin: string;
  onPriceMinChange: (value: string) => void;
  priceMax: string;
  onPriceMaxChange: (value: string) => void;
  sortBy: 'name' | 'price' | 'newest';
  onSortChange: (value: 'name' | 'price' | 'newest') => void;
  onReset: () => void;
  onRefresh: () => void;
  categories: string[];
  isRefreshing?: boolean;
}

export default function MenuFilters({
  searchTerm,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  availabilityFilter,
  onAvailabilityChange,
  priceMin,
  onPriceMinChange,
  priceMax,
  onPriceMaxChange,
  sortBy,
  onSortChange,
  onReset,
  onRefresh,
  categories,
  isRefreshing = false,
}: MenuFiltersProps) {
  const [showPriceFilter, setShowPriceFilter] = useState(false);

  const hasActiveFilters =
    searchTerm ||
    selectedCategory ||
    availabilityFilter !== 'all' ||
    priceMin ||
    priceMax ||
    sortBy !== 'name';

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 mb-6 border border-gray-200">
      {/* Main Filters Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        {/* Search */}
        <div className="lg:col-span-2">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg
                className="h-5 w-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <Input
              placeholder="Search by name or description..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-10 pr-10"
            />
            {searchTerm && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
                aria-label="Clear search"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Category Filter */}
        <Select
          value={selectedCategory}
          onChange={(e) => onCategoryChange(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </Select>

        {/* Availability Filter */}
        <Select
          value={availabilityFilter}
          onChange={(e) => onAvailabilityChange(e.target.value as 'all' | 'available' | 'unavailable')}
        >
          <option value="all">All Items</option>
          <option value="available">Available Only</option>
          <option value="unavailable">Unavailable Only</option>
        </Select>
      </div>

      {/* Advanced Filters & Actions Row */}
      <div className="pt-4 border-t border-gray-200">
        <div className="flex flex-wrap items-center gap-4">
          {/* Price Range Toggle */}
          <button
            onClick={() => setShowPriceFilter(!showPriceFilter)}
            className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1 transition-colors"
          >
            <svg
              className={`h-4 w-4 transition-transform ${showPriceFilter ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
            <span>Price Range</span>
          </button>

          {/* Price Range Inputs */}
          {showPriceFilter && (
            <div className="flex items-center gap-2">
              <Input
                type="number"
                placeholder="Min"
                value={priceMin}
                onChange={(e) => onPriceMinChange(e.target.value)}
                className="w-24"
                min="0"
                step="0.01"
              />
              <span className="text-gray-500">-</span>
              <Input
                type="number"
                placeholder="Max"
                value={priceMax}
                onChange={(e) => onPriceMaxChange(e.target.value)}
                className="w-24"
                min="0"
                step="0.01"
              />
            </div>
          )}

          {/* Sort */}
          <div className="flex items-center gap-2 ml-auto">
            <label className="text-sm text-gray-600 whitespace-nowrap font-medium">Sort by:</label>
            <Select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as 'name' | 'price' | 'newest')}
              className="w-40"
            >
              <option value="name">Name A-Z</option>
              <option value="price">Price Low-High</option>
              <option value="newest">Last Updated</option>
            </Select>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            {hasActiveFilters && (
              <Button
                variant="secondary"
                onClick={onReset}
                className="whitespace-nowrap"
              >
                <svg
                  className="h-4 w-4 inline mr-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
                Reset
              </Button>
            )}
            <Button
              variant="secondary"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="whitespace-nowrap"
            >
              {isRefreshing ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-2 h-4 w-4 inline"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Refreshing...
                </>
              ) : (
                <>
                  <svg
                    className="h-4 w-4 inline mr-1"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                    />
                  </svg>
                  Refresh
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
