export default function Avatar({ name = '', tone = 'sun', size = 'md', className = '' }) {
  const letters = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  return (
    <span
      className={`avatar avatar--${size} tone-${tone} ${className}`.trim()}
      aria-hidden="true"
    >
      {letters || 'AH'}
    </span>
  );
}
