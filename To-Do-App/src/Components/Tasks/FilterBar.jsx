import { LayoutGrid, List, Search, Trash2, X } from 'lucide-react';
import { PRIORITIES } from '../../types/taskSchema';
import CustomSelect from '../UI/CustomSelect';

const STATUS_TABS = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'today', label: 'Today' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'completed', label: 'Done' },
];

export default function FilterBar({
  search,
  onSearchChange,
  statusFilter,
  onStatusChange,
  priorityFilter,
  onPriorityChange,
  tagFilter,
  onTagChange,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  availableTags,
  counts,
  onClearCompleted,
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 border-b border-line/60 pb-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Horizontal scrollable status tabs on mobile, wrapped row on desktop */}
        <div className="no-scrollbar flex flex-nowrap items-center gap-1 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.id;
            const count = counts[tab.id] ?? 0;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onStatusChange(tab.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition sm:py-1 ${
                  active
                    ? 'cta-primary shadow-sm'
                    : 'text-muted hover:bg-elevated/70 hover:text-ink'
                }`}
              >
                <span>{tab.label}</span>
                <span className={`font-mono text-[10px] ${active ? 'opacity-75' : 'text-muted/75'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="relative w-full sm:w-48">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Filter tasks…"
              className="control-surface w-full rounded-md py-2 pl-8 pr-7 text-base sm:py-1.5 sm:text-xs"
            />
            {search && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-ink"
              >
                <X className="h-3.5 w-3.5 sm:h-3 sm:w-3" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <CustomSelect
              ariaLabel="Filter by priority"
              value={priorityFilter}
              onChange={onPriorityChange}
              options={[
                { value: 'all', label: 'All Priorities' },
                ...Object.values(PRIORITIES).map((p) => ({ value: p.id, label: p.label })),
              ]}
              className="flex-1 sm:min-w-[122px] sm:flex-none"
            />

            <CustomSelect
              ariaLabel="Sort tasks"
              value={sortBy}
              onChange={onSortChange}
              options={[
                { value: 'manual', label: 'Manual Order' },
                { value: 'priority', label: 'Priority' },
                { value: 'dueDate', label: 'Due Date' },
                { value: 'createdAt', label: 'Newest' },
              ]}
              menuAlign="right"
              className="flex-1 sm:min-w-[122px] sm:flex-none"
            />

            {/* Grid / List View Switch */}
            <div
              role="group"
              aria-label="Layout view"
              className="control-surface inline-flex shrink-0 items-center gap-0.5 rounded-md p-0.5"
            >
              <button
                type="button"
                onClick={() => onViewModeChange('grid')}
                title="Portrait grid view (3 columns)"
                aria-label="Portrait grid view"
                aria-pressed={viewMode === 'grid'}
                className={`rounded-sm p-1.5 transition ${
                  viewMode === 'grid'
                    ? 'cta-primary shadow-sm'
                    : 'text-muted hover:text-ink'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange('list')}
                title="List view"
                aria-label="List view"
                aria-pressed={viewMode === 'list'}
                className={`rounded-sm p-1.5 transition ${
                  viewMode === 'list'
                    ? 'cta-primary shadow-sm'
                    : 'text-muted hover:text-ink'
                }`}
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>

            {counts.completed > 0 && (
              <button
                type="button"
                onClick={onClearCompleted}
                title="Clear completed tasks"
                className="task-action-danger inline-flex shrink-0 items-center gap-1 rounded-md p-1.5 text-xs font-medium sm:px-2.5"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Clear done</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {availableTags.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {availableTags.map((tag) => {
            const active = tagFilter === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => onTagChange(active ? '' : tag)}
                className={`rounded-md px-2.5 py-0.5 font-mono text-[11px] transition ${
                  active
                    ? 'cta-primary shadow-sm'
                    : 'liquid-bar text-muted hover:text-ink'
                }`}
              >
                #{tag}
              </button>
            );
          })}
          {tagFilter && (
            <button
              type="button"
              onClick={() => onTagChange('')}
              className="px-1.5 text-[11px] text-muted underline underline-offset-2 hover:text-ink"
            >
              reset
            </button>
          )}
        </div>
      )}
    </div>
  );
}
