import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Alert, EmptyState, LoadingState } from '../../components/feedback/index.js';

describe('feedback components', () => {
  it('renders alerts with a status role', () => {
    render(<Alert title="Saved">Changes stored</Alert>);

    expect(screen.getByRole('status')).toHaveTextContent('Saved');
    expect(screen.getByRole('status')).toHaveTextContent('Changes stored');
  });

  it('renders error alerts with an alert role', () => {
    render(<Alert tone="error">Something went wrong</Alert>);

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
  });

  it('renders loading state accessibly', () => {
    render(<LoadingState label="Loading data" />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading data');
  });

  it('renders an empty state heading and message', () => {
    render(<EmptyState title="Workspace" message="Ready" />);

    expect(screen.getByRole('heading', { name: 'Workspace' })).toBeInTheDocument();
    expect(screen.getByText('Ready')).toBeInTheDocument();
  });

  it('renders empty state actions when provided', () => {
    render(
      <EmptyState title="No cart items" message="Start shopping">
        <a href="/customer/products">Browse products</a>
      </EmptyState>
    );

    expect(screen.getByRole('link', { name: /browse products/i })).toHaveAttribute(
      'href',
      '/customer/products'
    );
  });
});
