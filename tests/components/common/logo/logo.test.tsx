import { expect, it, describe } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import { Logo } from '@components/common/logo/logo.component';

describe('Logo Component', () => {
  it('should render the logo text', () => {
    render(<Logo />);
    expect(screen.getByText('Parent')).toBeDefined();
    expect(screen.getByText('Hub')).toBeDefined();
  });

  it('should apply size classes correctly', () => {
    const { container } = render(<Logo size="lg" />);
    expect(container.firstChild).toBeDefined();
    expect((container.firstChild as HTMLElement).className).toContain(
      'text-5xl'
    );
  });
});
