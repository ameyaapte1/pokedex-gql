import React from 'react';
import { useStyles } from './SearchBar.styles';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({ value, onChange }) => {
  const { classes } = useStyles();

  return (
    <div className={classes.searchContainer}>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search Pokémon..."
        className={classes.searchInput}
      />
      {value && (
        <button
          onClick={() => onChange('')}
          className={classes.clearButton}
          aria-label="Clear search"
        >
          ✕
        </button>
      )}
    </div>
  );
};
