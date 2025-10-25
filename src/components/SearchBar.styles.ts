import { tss } from '../tss';

export const useStyles = tss.create({
  searchContainer: {
    position: 'relative',
    width: '100%',
    maxWidth: '600px',
    margin: '0 auto 24px',
  },
  searchInput: {
    width: '100%',
    padding: '12px 40px 12px 16px',
    fontSize: '16px',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    outline: 'none',
    transition: 'border-color 0.2s',
    '&:focus': {
      borderColor: '#1890ff',
    },
    '&::placeholder': {
      color: '#999',
    },
  },
  clearButton: {
    position: 'absolute',
    right: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    fontSize: '20px',
    color: '#999',
    cursor: 'pointer',
    padding: '4px',
    lineHeight: 1,
    transition: 'color 0.2s',
    '&:hover': {
      color: '#333',
    },
  },
});
