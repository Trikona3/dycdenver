type Props = { className?: string; variant?: 'full' | 'menu' };

export function Logo({ className, variant = 'full' }: Props) {
  const menu = variant === 'menu';
  return (
    <img
      className={className}
      src={menu ? '/om-yoga-denver-logo-menu-line.png' : '/om-yoga-denver-logo-gold-navy.png'}
      alt="Om Yoga Denver"
      width={menu ? 1536 : 1254}
      height={menu ? 1024 : 1254}
    />
  );
}
