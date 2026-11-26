export const designTokens = {
  colors: {
    primary: '#16A34A',
    primaryDark: '#166534',
    primaryLight: '#DCFCE7',
    background: '#F8FAFC',
    surface: '#FFFFFF',
    border: '#EEF2F7',
    text: '#111827',
    textMuted: '#6B7280',
    success: '#22C55E',
    warning: '#F59E0B',
    danger: '#EF4444',
    info: '#3B82F6',
    aiAccent: '#EDE9FE',
    weatherAccent: '#DBEAFE',
    analyticsAccent: '#E0F2FE',
    cropAccent: '#FEF3C7',
    notificationAccent: '#FEE2E2',
  },
  typography: {
    displayXL: { size: '40px', weight: 700, lineHeight: '48px' },
    headingXL: { size: '32px', weight: 600, lineHeight: '40px' },
    headingL: { size: '28px', weight: 600, lineHeight: '36px' },
    headingM: { size: '22px', weight: 600, lineHeight: '28px' },
    title: { size: '18px', weight: 600, lineHeight: '24px' },
    body: { size: '16px', weight: 400, lineHeight: '24px' },
    label: { size: '14px', weight: 600, lineHeight: '20px' },
    caption: { size: '12px', weight: 400, lineHeight: '18px' },
  },
  spacing: [8, 16, 24, 32, 48, 64],
  radii: {
    card: 16,
    button: 12,
    input: 12,
    badge: 999,
  },
  shadows: {
    soft: '0 4px 20px rgba(0,0,0,0.05)',
    card: '0 12px 30px rgba(15,23,42,0.06)',
  },
  motion: {
    duration: 200,
    easing: 'ease-out',
  },
};

export const themeTokens = {
  ...designTokens.colors,
  radius: designTokens.radii,
  spacing: designTokens.spacing,
};
