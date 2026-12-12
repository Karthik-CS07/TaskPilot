import { Search, X } from 'lucide-react';

/**
 * Reusable search input with leading icon and quick clear action.
 */
function SearchBar({
  value,
  onChange,
  placeholder = 'Search...',
  className = '',
  ariaLabel = 'Search',
}) {
  return (
    <div className={`relative ${className}`}>
      <Search
        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#737987]"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="w-full rounded-xl border border-[#E7E9F0] bg-white py-2 pr-8 pl-9 text-sm text-[#171923] placeholder:text-[#737987] focus:border-[#6257E8] focus:ring-2 focus:ring-[#6257E8]/15 focus:outline-none"
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-[#737987] hover:bg-[#F7F8FC] hover:text-[#171923]"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

export default SearchBar;
