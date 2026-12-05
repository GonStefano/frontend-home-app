import React, { createContext, useContext } from "react";

interface WebPhoneFrameContextValue {
  isPhoneFrame: boolean;
  portalHost: unknown | null;
}

export const WebPhoneFrameContext = createContext<WebPhoneFrameContextValue>({
  isPhoneFrame: false,
  portalHost: null,
});

export function useWebPhoneFrame() {
  return useContext(WebPhoneFrameContext);
}
