type Props = { className?: string; variant?: 'full' | 'menu' };

export function Logo({ className, variant = 'full' }: Props) {
  const menu = variant === 'menu';
  return (
    <img
      className={className}
      src={menu ? '/om-yoga-denver-logo-menu-line.png' : '/om-yoga-denver-logo-main-upright.png'}
      alt={menu ? 'Om Yoga Denver' : 'Om Yoga Denver — Promoting Dharma in Daily Life'}
      width={menu ? 1536 : 1254}
      height={menu ? 1024 : 1254}
    />
  );
}
