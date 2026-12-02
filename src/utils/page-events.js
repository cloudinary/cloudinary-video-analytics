export const createPageTracker = (events, isMobile) => {
  if (isMobile) {
    return createMobilePageTracker(events);
  }

  return createDesktopPageTracker(events);
};

const createMobilePageTracker = ({ onPageViewStart, onPageViewEnd }) => {
  const handleVisibilityChange = () => {
    if (document.visibilityState === 'visible') {
      onPageViewStart?.();
    } else if (document.visibilityState === 'hidden') {
      onPageViewEnd?.();
    }
  };

  document.addEventListener('visibilitychange', handleVisibilityChange);

  if (document.visibilityState === 'visible') {
    onPageViewStart?.();
  }

  return () => {
    document.removeEventListener('visibilitychange', handleVisibilityChange);
  };
};

const createDesktopPageTracker = ({ onPageViewStart, onPageViewEnd }) => {
  let pageViewEnded = false;
  const handlePageLoad = () => onPageViewStart?.();
  const handleBeforeUnload = () => {
    pageViewEnded = true;
    onPageViewEnd?.();
  };
  // page restored from the back/forward cache after it was left: start a new page view
  const handlePageShow = (event) => {
    if (event.persisted && pageViewEnded) {
      pageViewEnded = false;
      onPageViewStart?.();
    }
  };

  if (document.readyState === 'complete') {
    handlePageLoad();
  } else {
    window.addEventListener('load', handlePageLoad);
  }

  window.addEventListener('beforeunload', handleBeforeUnload);
  window.addEventListener('pageshow', handlePageShow);

  return () => {
    window.removeEventListener('load', handlePageLoad);
    window.removeEventListener('beforeunload', handleBeforeUnload);
    window.removeEventListener('pageshow', handlePageShow);
  };
};
