import React from 'react';
import type { FilterType, PriorityType, SortType } from '../types';

interface FilterBarProps {
  currentFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  activeCount: number;
  completedCount: number;
  onClearCompleted: () => void;
  sortBy: SortType;
  onSortChange: (sort: SortType) => void;
  priorityFilter: PriorityType | 'all';
  onPriorityFilterChange: (priority: PriorityType | 'all') => void;
  tagFilter: string;
  onTagFilterChange: (tag: string) => void;
  availableTags: string[];
  hasNotificationPermission: boolean;
  onRequestNotifications: () => void;
}

const FilterBar: React.FC<FilterBarProps> = ({
  currentFilter,
  onFilterChange,
  searchQuery,
  onSearchChange,
  activeCount,
  completedCount,
  onClearCompleted,
  sortBy,
  onSortChange,
  priorityFilter,
  onPriorityFilterChange,
  tagFilter,
  onTagFilterChange,
  availableTags,
  hasNotificationPermission,
  onRequestNotifications,
}) => {
  return (
    <div className="filter-bar">
      <div className="search-container">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search todos..."
          className="search-input"
        />
      </div>
      
      <div className="filter-row">
        <div className="filter-buttons">
          <button
            onClick={() => onFilterChange('all')}
            className={`btn ${currentFilter === 'all' ? 'active' : ''}`}
          >
            All
          </button>
          <button
            onClick={() => onFilterChange('active')}
            className={`btn ${currentFilter === 'active' ? 'active' : ''}`}
          >
            Active ({activeCount})
          </button>
          <button
            onClick={() => onFilterChange('completed')}
            className={`btn ${currentFilter === 'completed' ? 'active' : ''}`}
          >
            Completed ({completedCount})
          </button>
        </div>

        {completedCount > 0 && (
          <button onClick={onClearCompleted} className="btn btn-clear">
            Clear Completed
          </button>
        )}
      </div>

      <div className="filter-row">
        <div className="form-group">
          <label htmlFor="sort-by">Sort by</label>
          <select
            id="sort-by"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortType)}
            className="filter-select"
          >
            <option value="createdAt">Created Date</option>
            <option value="dueDate">Due Date</option>
            <option value="priority">Priority</option>
            <option value="alphabetical">Alphabetical</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="priority-filter">Priority</label>
          <select
            id="priority-filter"
            value={priorityFilter}
            onChange={(e) => onPriorityFilterChange(e.target.value as PriorityType | 'all')}
            className="filter-select"
          >
            <option value="all">All Priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="tag-filter">Tag</label>
          <select
            id="tag-filter"
            value={tagFilter}
            onChange={(e) => onTagFilterChange(e.target.value)}
            className="filter-select"
          >
            <option value="">All Tags</option>
            {availableTags.map((tag) => (
              <option key={tag} value={tag}>
                #{tag}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!hasNotificationPermission && (
        <div className="notification-prompt">
          <button onClick={onRequestNotifications} className="btn btn-notification">
            🔔 Enable Notifications for Reminders
          </button>
        </div>
      )}
    </div>
  );
};

export default FilterBar;
