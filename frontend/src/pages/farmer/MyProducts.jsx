import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Trash2, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { getMyProducts, deleteProduct, editProduct } from '../../api/farmerAPI';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import ConfirmModal from '../../components/ui/ConfirmModal';
import Input from '../../components/ui/Input';
import Loader from '../../components/ui/Loader';
import EmptyState from '../../components/ui/EmptyState';
import { formatCurrency } from '../../utils/formatters';

const MyProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editItem, setEditItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [editForm, setEditForm] = useState({});

  const load = async () => {
    setLoading(true);
    try {
      const res = await getMyProducts();
      setProducts(res.data.products || []);
    } catch { toast.error('Failed to load products'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async () => {
    setActionLoading(true);
    try {
      await deleteProduct(deleteId);
      toast.success('Product deleted');
      setDeleteId(null);
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Delete failed'); }
    finally { setActionLoading(false); }
  };

  const handleEdit = async () => {
    setActionLoading(true);
    try {
      await editProduct(editItem._id, editForm);
      toast.success('Product updated');
      setEditItem(null);
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed'); }
    finally { setActionLoading(false); }
  };

  const openEdit = (product) => {
    setEditItem(product);
    setEditForm({ name: product.name, price: product.price, quantity: product.quantity, category: product.category });
  };

  if (loading) return <Loader text="Loading products..." />;

  return (
    <div>
      <PageHeader title="My Products" subtitle={`${products.length} product${products.length !== 1 ? 's' : ''} listed`}
        action={<Link to="/farmer/add-product"><Button leftIcon={<Plus />}>Add Product</Button></Link>} />

      {products.length === 0 ? (
        <EmptyState title="No products yet" description="Start selling by adding your first product."
          actionLabel="Add Product" onAction={() => window.location.href = '/farmer/add-product'} />
      ) : (
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((p) => (
            <Card key={p._id} hover padding={false} className="overflow-hidden flex flex-col h-full bg-surface border-border shadow-sm">
              <div className="aspect-[4/3] bg-surface-overlay border-b border-border">
                <img src={p.image?.url || 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400'}
                  alt={p.name} className="w-full h-full object-cover" />
              </div>
              <div className="p-4 flex flex-col flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-extrabold text-foreground truncate text-lg">{p.name}</h3>
                  <Badge variant="primary">{p.category}</Badge>
                </div>
                <p className="text-primary-600 font-black mt-2 text-xl">{formatCurrency(p.price)}</p>
                <p className="text-xs text-muted mt-1 font-medium">Qty: {p.quantity} {p.quantityUnit} · {p.city}</p>
                <div className="flex gap-2 mt-auto pt-4">
                  <Button size="sm" variant="outline" onClick={() => openEdit(p)} className="flex-1" leftIcon={<Pencil size={14} />}>Edit</Button>
                  <Button size="sm" variant="danger" onClick={() => setDeleteId(p._id)} className="flex-1 shadow-sm" leftIcon={<Trash2 size={14} />}>Delete</Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal isOpen={!!editItem} onClose={() => setEditItem(null)} title="Edit Product">
        <div className="space-y-4">
          <Input label="Name" value={editForm.name || ''} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
          <Input label="Price" type="number" value={editForm.price || ''} onChange={(e) => setEditForm({ ...editForm, price: e.target.value })} />
          <Input label="Quantity" type="number" value={editForm.quantity || ''} onChange={(e) => setEditForm({ ...editForm, quantity: e.target.value })} />
          <Input label="Category" value={editForm.category || ''} onChange={(e) => setEditForm({ ...editForm, category: e.target.value })} />
          <Button onClick={handleEdit} loading={actionLoading} fullWidth>Save Changes</Button>
        </div>
      </Modal>

      <ConfirmModal isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete}
        title="Delete Product" message="This action cannot be undone." loading={actionLoading} />
    </div>
  );
};

export default MyProducts;
