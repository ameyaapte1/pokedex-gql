import { tss } from '../tss';

export const useStyles = tss.create({
  paginationContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '12px',
    padding: '24px 0',
    marginTop: '24px',
  },
  navigationButton: {
    padding: '8px 16px',
    fontSize: '14px',
    fontWeight: 500,
    border: '1px solid #d9d9d9',
    borderRadius: '6px',
    background: '#fff',
    cursor: 'pointer',
    transition: 'all 0.2s',
    '&:hover:not(:disabled)': {
      borderColor: '#1890ff',
      color: '#1890ff',
    },
    '&:disabled': {
      cursor: 'not-allowed',
      opacity: 0.5,
      background: '#f5f5f5',
    },
  },
  pageNumbers: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
  },
  pageButton: {
    minWidth: '36px',
    height: '36px',
    padding: '0 8px',
    fontSize: '14px',
    border: '1px solid #d9d9d9',
    borderRadius: '6px',
    background: '#fff',
    cursor: 'pointer',
    transition: 'all 0.2s',
    '&:hover': {
      borderColor: '#1890ff',
      color: '#1890ff',
    },
  },
  activePageButton: {
    borderColor: '#1890ff',
    color: '#fff',
    background: '#1890ff',
    fontWeight: 600,
    '&:hover': {
      borderColor: '#1890ff',
      color: '#fff',
    },
  },
  ellipsis: {
    padding: '0 4px',
    color: '#999',
    userSelect: 'none',
  },
});
