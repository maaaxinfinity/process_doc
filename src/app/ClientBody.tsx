"use client";

// This component is used to ensure that the body tag is handled on the client,
// which can be necessary for components that use portals or directly manipulate the DOM.
// By marking this as a client component, we ensure that its children are also
// rendered in a client-side context, which is required for event handlers and hooks to work.

export default function ClientBody({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
