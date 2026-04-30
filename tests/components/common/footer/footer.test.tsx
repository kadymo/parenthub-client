import { expect, it, describe } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import { Footer } from '@components/common/footer/footer.component';
import { I18nextProvider } from 'react-i18next';
import i18n from '@utils/i18n/i18n';

describe('Footer Component', () => {
  it('should render footer sections', () => {
    render(
      <I18nextProvider i18n={i18n}>
        <Footer />
      </I18nextProvider>
    );

    expect(screen.getByText('Platform')).toBeDefined();
    expect(screen.getByText('Support')).toBeDefined();
    expect(screen.getByText('Legal')).toBeDefined();
  });

  it('should render footer links', () => {
    render(
      <I18nextProvider i18n={i18n}>
        <Footer />
      </I18nextProvider>
    );

    expect(screen.getByText('Features')).toBeDefined();
    expect(screen.getByText('How it works')).toBeDefined();
    expect(screen.getByText('Pricing')).toBeDefined();
  });

  it('should render copyright text', () => {
    render(
      <I18nextProvider i18n={i18n}>
        <Footer />
      </I18nextProvider>
    );

    const copyrightText = screen.getByText(/© 2026 ParentHub/);
    expect(copyrightText).toBeDefined();
  });
});
