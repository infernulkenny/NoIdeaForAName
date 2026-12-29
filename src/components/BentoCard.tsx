import React from 'react';

interface BentoCardProps {
  className?: string;
  children: React.ReactNode;
  elevated?: boolean;
  recessed?: boolean;
  hoverable?: boolean;
}

export const BentoCard: React.FC<BentoCardProps> = ({
  className,
  children,
  elevated = false,
  recessed = false,
  hoverable = true,
}) => {
  return (
    <div
      className={[
        'bento-card',
        elevated ? 'bento-elevated' : '',
        recessed ? 'bento-recessed' : '',
        hoverable ? '' : '',
        className || '',
      ]
        .join(' ')
        .trim()}
    >
      {children}
    </div>
  );
};

interface BentoCoverProps {
  src: string;
  alt: string;
  className?: string;
  withScrim?: boolean;
}

export const BentoCover: React.FC<BentoCoverProps> = ({
  src,
  alt,
  className,
  withScrim = true,
}) => {
  return (
    <div className={`bento-cover ${className || ''}`} aria-hidden="true">
      <img src={src} alt={alt} loading="lazy" />
      {withScrim && <div className="bento-scrim" />}
      <div className="bento-glow bento-glow-indigo" />
      <div className="bento-glow bento-glow-violet" />
    </div>
  );
};
