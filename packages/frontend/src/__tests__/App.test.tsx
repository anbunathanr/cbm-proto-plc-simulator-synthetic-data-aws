// Test file for App component
import { render, screen } from '@testing-library/react';
import App from '../App';

describe('App Component', () => {
  it('renders CBM Prototype heading', () => {
    render(<App />);
    const heading = screen.getByText('CBM Prototype');
    expect(heading).toBeInTheDocument();
  });

  it('renders description text', () => {
    render(<App />);
    const description = screen.getByText('Condition-Based Monitoring System');
    expect(description).toBeInTheDocument();
  });

  it('renders placeholder message', () => {
    render(<App />);
    const placeholder = screen.getByText('Frontend application will be implemented in subsequent tasks.');
    expect(placeholder).toBeInTheDocument();
  });
});