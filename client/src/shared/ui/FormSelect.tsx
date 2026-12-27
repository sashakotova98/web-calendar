import { useEffect, useRef } from 'react';
import { ChevronDown } from 'lucide-react';

export interface FormSelectOption {
  value: string;
  label: string;
  color?: string;
}

interface FormSelectProps {
  options: readonly FormSelectOption[];
  value: string;
  onChange: (value: string) => void;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  label?: string;
  placeholder?: string;
  showChevron?: boolean;
  autoScrollSelected?: boolean;
  triggerClassName?: string;
  menuClassName?: string;
}

export function FormSelect({
  options,
  value,
  onChange,
  isOpen,
  onToggle,
  onClose,
  label,
  placeholder = 'Select option',
  showChevron = false,
  autoScrollSelected = false,
  triggerClassName = 'pt-1 pb-2 text-[15px]',
  menuClassName = 'left-0 right-0 max-h-48',
}: FormSelectProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const selected = options.find((opt) => opt.value === value);

  useEffect(() => {
    if (!isOpen || !autoScrollSelected) return;
    const activeItem = listRef.current?.querySelector<HTMLElement>(
      '[data-selected="true"]',
    );
    activeItem?.scrollIntoView({ block: 'center' });
  }, [isOpen, autoScrollSelected]);

  return (
    <div className="relative flex-1 min-w-0" data-dropdown-root>
      {label && (
        <span className="block text-[11px] font-bold text-[#323749]">{label}</span>
      )}

      <button
        type="button"
        onClick={onToggle}
        className={[
          'w-full border-b border-[#858585] flex items-center justify-between gap-2 text-left text-[#323749] hover:border-[#323749] cursor-pointer',
          triggerClassName,
        ].join(' ')}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          {selected?.color && (
            <span
              className="h-3.5 w-3.5 shrink-0 rounded-[3px]"
              style={{ backgroundColor: selected.color }}
            />
          )}
          <span className="truncate">{selected?.label ?? placeholder}</span>
        </span>
        {showChevron && <ChevronDown size={15} className="shrink-0 text-[#5b5f6e]" />}
      </button>

      {isOpen && (
        <ul
          ref={listRef}
          className={[
            'absolute top-full mt-1 z-50 overflow-y-auto rounded-lg border border-[#dedfe5] bg-white py-1 shadow-[0_6px_18px_rgba(0,0,0,0.12)]',
            menuClassName,
          ].join(' ')}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li key={opt.value}>
                <button
                  type="button"
                  data-selected={isSelected ? 'true' : undefined}
                  onClick={() => {
                    onChange(opt.value);
                    onClose();
                  }}
                  className={[
                    'w-full px-3 py-1.5 flex items-center gap-2.5 text-left text-sm cursor-pointer hover:bg-gray-100',
                    isSelected ? 'bg-gray-100 font-medium' : '',
                  ].join(' ')}
                >
                  {opt.color && (
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-[3px]"
                      style={{ backgroundColor: opt.color }}
                    />
                  )}
                  <span className="truncate">{opt.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
