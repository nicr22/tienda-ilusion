import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { ProductGrid } from '@/components/productos/ProductGrid';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useProductos } from '@/hooks/useProductos';
import { useCategorias } from '@/hooks/useCategorias';

const CatalogoPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [sortBy, setSortBy] = useState('newest');

  const categoriaId = searchParams.get('categoria') || undefined;
  const destacados = searchParams.get('destacados') === 'true';
  const searchQuery = searchParams.get('search') || undefined;

  const { data: productos, isLoading } = useProductos({
    categoriaId,
    destacados: destacados || undefined,
    search: searchQuery,
  });

  const { data: categorias } = useCategorias();

  const sortedProductos = useMemo(() => {
    if (!productos) return [];
    
    const sorted = [...productos];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.precio - b.precio);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.precio - a.precio);
        break;
      case 'name':
        sorted.sort((a, b) => a.nombre.localeCompare(b.nombre));
        break;
      case 'newest':
      default:
        sorted.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }
    return sorted;
  }, [productos, sortBy]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams);
    if (searchInput.trim()) {
      params.set('search', searchInput.trim());
    } else {
      params.delete('search');
    }
    setSearchParams(params);
  };

  const handleCategoriaChange = (value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value === 'all') {
      params.delete('categoria');
    } else {
      params.set('categoria', value);
    }
    params.delete('destacados');
    setSearchParams(params);
  };

  const clearFilters = () => {
    setSearchParams({});
    setSearchInput('');
  };

  return (
    <MainLayout>
      <div className="container py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-2">
            {destacados ? 'Productos Destacados' : 'Catálogo'}
          </h1>
          <p className="text-muted-foreground">
            {searchQuery
              ? `Resultados para "${searchQuery}"`
              : 'Encuentra el regalo perfecto para cada ocasión'}
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <form onSubmit={handleSearch} className="flex-1 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Buscar productos..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button type="submit" variant="secondary">
              Buscar
            </Button>
          </form>

          <div className="flex gap-2">
            <Select value={categoriaId || 'all'} onValueChange={handleCategoriaChange}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Categoría" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las categorías</SelectItem>
                {categorias?.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[160px]">
                <SlidersHorizontal className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Ordenar" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Más recientes</SelectItem>
                <SelectItem value="name">Nombre A-Z</SelectItem>
                <SelectItem value="price-asc">Precio: Menor a mayor</SelectItem>
                <SelectItem value="price-desc">Precio: Mayor a menor</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Active Filters */}
        {(searchQuery || categoriaId || destacados) && (
          <div className="flex items-center gap-2 mb-6">
            <span className="text-sm text-muted-foreground">Filtros activos:</span>
            <Button variant="outline" size="sm" onClick={clearFilters}>
              Limpiar filtros
            </Button>
          </div>
        )}

        {/* Products Grid */}
        <ProductGrid productos={sortedProductos} isLoading={isLoading} />
      </div>
    </MainLayout>
  );
};

export default CatalogoPage;
