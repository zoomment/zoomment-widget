import React from 'react';
import { StyleSheetManager, ThemeProvider } from 'styled-components';
import containerQueries from '../../utils/containerQueries';
import { isolationPlugin } from '../../utils/isolation';

const themes = {
  black: {
    // Floating surfaces: account menu, dashboard dialog
    menuBackground: '#141414',
    // Second neutral layer: the dashboard's page list (navigation)
    paneBackground: '#0b0b0b',
    // Elevation of floating surfaces (menus, the dashboard dialog)
    menuShadow: '0 6px 20px rgba(0, 0, 0, 0.6)',
    // Dims the host page behind the dashboard dialog
    backdrop: 'rgba(0, 0, 0, 0.72)',
    // Hairline dividers (bar, list); field edges are 3:1 against fill and page
    dividerColor: '#262626',
    fieldBorder: '#6b6b6b',
    // The one accent: Post, active and selected states (white text 4.7:1)
    accent: '#2b6de8',
    accentHover: '#2563eb',
    // Focus indicators: 3:1 or more against every ground of the theme
    focusRing: '#69b1ff',
    // Rows, selection and pills (owner panel, sign-in)
    rowHover: 'rgba(255, 255, 255, 0.05)',
    rowSelected: 'rgba(22, 119, 255, 0.14)',
    accentSelection: 'rgba(43, 109, 232, 0.45)',
    pillBackground: 'rgba(22, 119, 255, 0.2)',
    pillColor: '#69b1ff',
    // Error surfaces (owner panel, sign-in)
    errorBackground: 'rgba(239, 68, 68, 0.12)',
    errorText: '#f87171',
    // Text colors
    textColor: '#fff',
    textMuted: '#afb0b1',
    // Backgrounds
    inputBackground: '#000',
    // Borders
    borderColor: '#2d2d2d',
    // Primary button
    buttonBackground: '#2b6de8',
    buttonBackgroundHover: '#2563eb',
    buttonColor: '#fff',
    // Solid status fills behind white text (white 4.8:1 on danger, 5.0:1 on success)
    dangerFill: '#dc2626',
    successFill: '#15803d',
    // Semantic colors
    successColor: '#22c55e',
    errorColor: '#f87171',
    verifiedColor: '#22c55e',
    // Vote colors
    voteUpColor: '#22c55e',
    voteDownColor: '#ef4444'
  },
  dark: {
    // Floating surfaces: account menu, dashboard dialog
    menuBackground: '#262a35',
    // Second neutral layer: the dashboard's page list (navigation)
    paneBackground: '#20232c',
    // Elevation of floating surfaces (menus, the dashboard dialog)
    menuShadow: '0 6px 20px rgba(0, 0, 0, 0.45)',
    // Dims the host page behind the dashboard dialog
    backdrop: 'rgba(8, 10, 15, 0.62)',
    // Hairline dividers (bar, list); field edges are 3:1 against fill and page
    dividerColor: '#2e3340',
    fieldBorder: '#707a8e',
    // The one accent: Post, active and selected states (white text 4.7:1)
    accent: '#2b6de8',
    accentHover: '#2563eb',
    // Focus indicators: 3:1 or more against every ground of the theme
    focusRing: '#69b1ff',
    // Rows, selection and pills (owner panel, sign-in)
    rowHover: 'rgba(255, 255, 255, 0.04)',
    rowSelected: 'rgba(22, 119, 255, 0.12)',
    accentSelection: 'rgba(43, 109, 232, 0.45)',
    pillBackground: 'rgba(22, 119, 255, 0.2)',
    pillColor: '#69b1ff',
    // Error surfaces (owner panel, sign-in)
    errorBackground: 'rgba(239, 68, 68, 0.12)',
    errorText: '#f87171',
    // Text colors
    textColor: '#fff',
    textMuted: '#959db0',
    // Backgrounds
    inputBackground: '#282c37',
    // Borders
    borderColor: '#393f4f',
    // Primary button
    buttonBackground: '#2b6de8',
    buttonBackgroundHover: '#2563eb',
    buttonColor: '#fff',
    // Solid status fills behind white text (white 4.8:1 on danger, 5.0:1 on success)
    dangerFill: '#dc2626',
    successFill: '#15803d',
    // Semantic colors
    successColor: '#22c55e',
    errorColor: '#f87171',
    verifiedColor: '#22c55e',
    // Vote colors
    voteUpColor: '#22c55e',
    voteDownColor: '#ef4444'
  },
  light: {
    // Floating surfaces: account menu, dashboard dialog
    menuBackground: '#ffffff',
    // Second neutral layer: the dashboard's page list (navigation)
    paneBackground: '#f6f7f9',
    // Elevation of floating surfaces (menus, the dashboard dialog)
    menuShadow: '0 6px 20px rgba(0, 0, 0, 0.12)',
    // Dims the host page behind the dashboard dialog
    backdrop: 'rgba(15, 23, 42, 0.4)',
    // Hairline dividers (bar, list); field edges are 3:1 against fill and page
    dividerColor: '#e3e6e8',
    fieldBorder: '#868f97',
    // The one accent: Post, active and selected states (white text 4.7:1)
    accent: '#2b6de8',
    accentHover: '#2563eb',
    // Focus indicators: 3:1 or more against every ground of the theme
    focusRing: '#2b6de8',
    // Rows, selection and pills (owner panel, sign-in)
    rowHover: 'rgba(15, 23, 42, 0.035)',
    rowSelected: 'rgba(22, 119, 255, 0.06)',
    accentSelection: 'rgba(43, 109, 232, 0.22)',
    pillBackground: 'rgba(22, 119, 255, 0.1)',
    pillColor: '#0958d9',
    // Error surfaces (owner panel, sign-in)
    errorBackground: 'rgba(220, 38, 38, 0.08)',
    errorText: '#b91c1c',
    // Text colors
    textColor: '#2a2e2e',
    textMuted: '#63737f',
    // Backgrounds
    inputBackground: '#f6f8f9',
    // Borders
    borderColor: '#d9d9d9',
    // Primary button
    buttonBackground: '#2b6de8',
    buttonBackgroundHover: '#2563eb',
    buttonColor: '#fff',
    // Solid status fills behind white text (white 4.8:1 on danger, 5.0:1 on success)
    dangerFill: '#dc2626',
    successFill: '#15803d',
    // Semantic colors
    successColor: '#16a34a',
    errorColor: '#dc2626',
    verifiedColor: '#16a34a',
    // Vote colors
    voteUpColor: '#16a34a',
    voteDownColor: '#dc2626'
  }
} as const;

type Props = {
  children: React.ReactNode;
  theme: string | null;
};

export default function Theme(props: Props) {
  const themeKey = (props.theme || 'light') as keyof typeof themes;
  const theme = themes[themeKey] || themes.light;
  return (
    <StyleSheetManager stylisPlugins={[containerQueries, isolationPlugin]}>
      <ThemeProvider theme={theme}>{props.children}</ThemeProvider>
    </StyleSheetManager>
  );
}
