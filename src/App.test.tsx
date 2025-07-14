import { render } from '@testing-library/react';
import App from './App';

describe('App component', () => {
  it('renders correctly', () => {
    const { asFragment } = render(<App />);
    // This creates a snapshot of the component's initial render
    expect(asFragment()).toMatchSnapshot();
  });
});