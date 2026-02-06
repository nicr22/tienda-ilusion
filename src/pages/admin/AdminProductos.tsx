import { useState } from 'react';
import { Plus, Pencil, Trash2, Star, Eye, EyeOff } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAllProductos, useCreateProducto, useUpdateProducto, useDeleteProducto, ProductoInput } from '@/hooks/useProductos';
import { useCategorias } from '@/hooks/useCategorias';
import { ImageUploader } from '@/components/admin/ImageUploader';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';

const AdminProductos = () => {
  const { data: productos, isLoading } = useAllProductos();
  const { data: categorias } = useCategorias();
  const createProducto = useCreateProducto();
  const updateProducto = useUpdateProducto();
  const deleteProducto = useDeleteProducto();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProducto, setEditingProducto] = useState<(ProductoInput & { id?: string }) | null>(null);

  const [uploadedImages, setUploadedImages] = useState<string[]>([]);

  const [formData, setFormData] = useState<ProductoInput>({
    nombre: '',
    descripcion: '',
    precio: 0,
    categoria_id: null,
    imagen_url: '',
    stock: 0,
    activo: true,
    destacado: false,
  });

  const resetForm = () => {
    setFormData({
      nombre: '',
      descripcion: '',
      precio: 0,
      categoria_id: null,
      imagen_url: '',
      stock: 0,
      activo: true,
      destacado: false,
    });
    setUploadedImages([]);
    setEditingProducto(null);
  };

  const openEditDialog = (producto: any) => {
    setEditingProducto(producto);
    // Build images array from imagen_url + imagenes
    const existingImages: string[] = [];
    if (producto.imagen_url) existingImages.push(producto.imagen_url);
    if (producto.imagenes?.length) {
      producto.imagenes.forEach((img: string) => {
        if (img && !existingImages.includes(img)) existingImages.push(img);
      });
    }
    setUploadedImages(existingImages);
    setFormData({
      nombre: producto.nombre,
      descripcion: producto.descripcion || '',
      precio: producto.precio,
      categoria_id: producto.categoria_id,
      imagen_url: producto.imagen_url || '',
      stock: producto.stock || 0,
      activo: producto.activo ?? true,
      destacado: producto.destacado ?? false,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const dataToSave: ProductoInput = {
      ...formData,
      imagen_url: uploadedImages[0] || null,
      imagenes: uploadedImages.slice(1),
    };

    try {
      if (editingProducto?.id) {
        await updateProducto.mutateAsync({ id: editingProducto.id, ...dataToSave });
        toast.success('Producto actualizado');
      } else {
        await createProducto.mutateAsync(dataToSave);
        toast.success('Producto creado');
      }
      setIsDialogOpen(false);
      resetForm();
    } catch (error) {
      toast.error('Error al guardar el producto');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteProducto.mutateAsync(id);
      toast.success('Producto eliminado');
    } catch (error) {
      toast.error('Error al eliminar el producto');
    }
  };

  const toggleActivo = async (producto: any) => {
    try {
      await updateProducto.mutateAsync({
        id: producto.id,
        nombre: producto.nombre,
        precio: producto.precio,
        activo: !producto.activo,
      });
      toast.success(producto.activo ? 'Producto desactivado' : 'Producto activado');
    } catch (error) {
      toast.error('Error al actualizar el producto');
    }
  };

  const toggleDestacado = async (producto: any) => {
    try {
      await updateProducto.mutateAsync({
        id: producto.id,
        nombre: producto.nombre,
        precio: producto.precio,
        destacado: !producto.destacado,
      });
      toast.success(producto.destacado ? 'Producto sin destacar' : 'Producto destacado');
    } catch (error) {
      toast.error('Error al actualizar el producto');
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN',
    }).format(price);
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-between mb-8">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <Skeleton className="h-96 w-full rounded-lg" />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Productos</h1>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Producto
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingProducto?.id ? 'Editar Producto' : 'Nuevo Producto'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label htmlFor="nombre">Nombre</Label>
                  <Input
                    id="nombre"
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    required
                  />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="descripcion">Descripción</Label>
                  <Textarea
                    id="descripcion"
                    value={formData.descripcion}
                    onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="precio">Precio (S/)</Label>
                  <Input
                    id="precio"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.precio}
                    onChange={(e) => setFormData({ ...formData, precio: parseFloat(e.target.value) || 0 })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="stock">Stock</Label>
                  <Input
                    id="stock"
                    type="number"
                    min="0"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div>
                  <Label htmlFor="categoria">Categoría</Label>
                  <Select
                    value={formData.categoria_id || 'none'}
                    onValueChange={(value) => setFormData({ ...formData, categoria_id: value === 'none' ? null : value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar categoría" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Sin categoría</SelectItem>
                      {categorias?.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {cat.nombre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2">
                  <Label>Imagenes del producto</Label>
                  <ImageUploader
                    images={uploadedImages}
                    onChange={setUploadedImages}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="activo"
                    checked={formData.activo}
                    onCheckedChange={(checked) => setFormData({ ...formData, activo: checked })}
                  />
                  <Label htmlFor="activo">Activo</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="destacado"
                    checked={formData.destacado}
                    onCheckedChange={(checked) => setFormData({ ...formData, destacado: checked })}
                  />
                  <Label htmlFor="destacado">Destacado</Label>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={createProducto.isPending || updateProducto.isPending}>
                  {editingProducto?.id ? 'Actualizar' : 'Crear'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">Imagen</TableHead>
                <TableHead>Nombre</TableHead>
                <TableHead>Categoría</TableHead>
                <TableHead>Precio</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {productos?.map((producto) => (
                <TableRow key={producto.id}>
                  <TableCell>
                    <div className="w-12 h-12 rounded bg-muted overflow-hidden">
                      {producto.imagen_url ? (
                        <img
                          src={producto.imagen_url}
                          alt={producto.nombre}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full text-xs text-muted-foreground">
                          Sin img
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{producto.nombre}</span>
                      {producto.destacado && (
                        <Star className="h-4 w-4 text-accent fill-accent" />
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {producto.categorias?.nombre || '-'}
                  </TableCell>
                  <TableCell>{formatPrice(producto.precio)}</TableCell>
                  <TableCell>
                    <Badge variant={producto.stock && producto.stock > 5 ? 'secondary' : 'destructive'}>
                      {producto.stock || 0}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={producto.activo ? 'default' : 'outline'}>
                      {producto.activo ? 'Activo' : 'Inactivo'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => toggleDestacado(producto)}
                        title={producto.destacado ? 'Quitar destacado' : 'Destacar'}
                      >
                        <Star className={`h-4 w-4 ${producto.destacado ? 'fill-accent text-accent' : ''}`} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => toggleActivo(producto)}
                        title={producto.activo ? 'Desactivar' : 'Activar'}
                      >
                        {producto.activo ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(producto)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>¿Eliminar producto?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Esta acción no se puede deshacer. Se eliminará permanentemente el producto "{producto.nombre}".
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(producto.id)}>
                              Eliminar
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {(!productos || productos.length === 0) && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No hay productos. Crea el primero.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AdminLayout>
  );
};

export default AdminProductos;
