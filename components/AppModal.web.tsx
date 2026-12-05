import { useWebPhoneFrame } from "@/context/webPhoneFrame.context";
import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Modal, type ModalProps } from "react-native";

const ANIMATION_DURATION = 300;

export function AppModal({
  visible = false,
  animationType = "none",
  onRequestClose,
  children,
  ...rest
}: ModalProps) {
  const { isPhoneFrame, portalHost } = useWebPhoneFrame();
  const canUsePhonePortal =
    isPhoneFrame &&
    typeof Element !== "undefined" &&
    portalHost instanceof Element;

  const isAnimated = animationType === "slide" || animationType === "fade";
  const [isRendered, setIsRendered] = useState(visible);
  const [isActive, setIsActive] = useState(visible && !isAnimated);

  useEffect(() => {
    if (!canUsePhonePortal) return;

    if (visible) {
      setIsRendered(true);
      if (!isAnimated) {
        setIsActive(true);
        return;
      }

      let frame2 = 0;
      const frame1 = requestAnimationFrame(() => {
        frame2 = requestAnimationFrame(() => {
          setIsActive(true);
        });
      });

      return () => {
        cancelAnimationFrame(frame1);
        cancelAnimationFrame(frame2);
      };
    }

    setIsActive(false);
    if (!isAnimated) {
      setIsRendered(false);
      return;
    }

    const timer = setTimeout(() => {
      setIsRendered(false);
    }, ANIMATION_DURATION);

    return () => clearTimeout(timer);
  }, [canUsePhonePortal, visible, isAnimated]);

  useEffect(() => {
    if (!canUsePhonePortal || !visible || !onRequestClose) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onRequestClose({} as never);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [canUsePhonePortal, visible, onRequestClose]);

  if (canUsePhonePortal) {
    if (!isRendered) return null;

    const transition =
      animationType === "slide"
        ? `transform ${ANIMATION_DURATION}ms ${
            isActive
              ? "cubic-bezier(0.215, 0.61, 0.355, 1)"
              : "cubic-bezier(0.47, 0, 0.745, 0.715)"
          }`
        : animationType === "fade"
          ? `opacity ${ANIMATION_DURATION}ms ease`
          : undefined;

    return createPortal(
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          pointerEvents: visible ? "auto" : "none",
          transform:
            animationType === "slide"
              ? isActive
                ? "translateY(0%)"
                : "translateY(100%)"
              : undefined,
          opacity: animationType === "fade" ? (isActive ? 1 : 0) : undefined,
          transition,
        }}
      >
        {children}
      </div>,
      portalHost,
    );
  }

  return (
    <Modal
      visible={visible}
      animationType={animationType}
      onRequestClose={onRequestClose}
      {...rest}
    >
      {children}
    </Modal>
  );
}
