import React from 'react';

export function SkeletonCard() {
  return <div className="skeleton skeleton-card" />;
}

export function SkeletonRow() {
  return (
    <div className="skeleton-row">
      <div className="skeleton skeleton-circle" />
      <div className="skeleton-row-content">
        <div className="skeleton skeleton-line skeleton-line-wide" />
        <div className="skeleton skeleton-line skeleton-line-narrow" />
      </div>
      <div className="skeleton skeleton-line skeleton-line-amount" />
    </div>
  );
}
