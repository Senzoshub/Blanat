type Props = { 
  name: string;
  logo?: string;
};

export function MerchantBadge({ name, logo }: Props) {
  // Get initials from name
  const initials = name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="inline-flex items-center gap-1.5 text-xs text-white/70">
      <div className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-[10px] font-medium">
        {logo ? (
          <img src={logo} alt={name} className="w-full h-full rounded-full object-cover" />
        ) : (
          <span>{initials}</span>
        )}
      </div>
      <span>{name}</span>
    </div>
  );
}

export default MerchantBadge;