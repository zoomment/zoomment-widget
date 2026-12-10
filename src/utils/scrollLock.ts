/**
 * Stops the host page from scrolling behind a dialog. Returns a function that puts back
 * exactly the inline styles that were there before (the host may have set its own).
 */
export const lockScroll = () => {
  const html = document.documentElement;
  const body = document.body;
  const saved = {
    htmlOverflow: html.style.overflow,
    bodyOverflow: body.style.overflow,
    bodyPadding: body.style.paddingRight
  };
  // Keep the page from shifting when its scrollbar disappears
  const scrollbar = window.innerWidth - html.clientWidth;
  if (scrollbar > 0) {
    const current = parseFloat(window.getComputedStyle(body).paddingRight) || 0;
    body.style.paddingRight = `${current + scrollbar}px`;
  }
  html.style.overflow = 'hidden';
  body.style.overflow = 'hidden';
  return () => {
    html.style.overflow = saved.htmlOverflow;
    body.style.overflow = saved.bodyOverflow;
    body.style.paddingRight = saved.bodyPadding;
  };
};
