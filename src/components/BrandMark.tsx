import brand from '../brand.json';

/** Marca do negócio: o logotipo, se houver; senão, o nome. Vem de src/brand.json. */
export function BrandMark({ name }: { name: string }) {
  if (brand.logo) {
    return (
      <img src={brand.logo} alt={name} className="block h-9 w-auto max-w-[200px] object-contain" />
    );
  }
  return <>{name}</>;
}
