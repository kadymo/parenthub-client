import { expect, it, describe } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import { Logo } from '@components/common/logo/logo.component';

describe('Logo Component', () => {
  it('should render the logo image', () => {
    render(<Logo />);
    const logoImage = screen.getByRole('img', { name: /ParentHub Logo/i });
    expect(logoImage).toBeDefined();
  });
});
