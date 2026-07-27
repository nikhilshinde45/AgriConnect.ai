import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { addProduct } from '../../api/farmerAPI';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Textarea from '../../components/ui/Textarea';
import Checkbox from '../../components/ui/Checkbox';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import PageHeader from '../../components/ui/PageHeader';
import { PRODUCT_CATEGORIES } from '../../utils/constants';

const AddProduct = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [image, setImage] = useState(null);
  const [discount, setDiscount] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    if (!image) { toast.error('Product image is required'); return; }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', image);
      formData.append('category', data.category);
      formData.append('name', data.name);
      formData.append('quantity', data.quantity);
      formData.append('weight', data.weight);
      formData.append('price', data.price);
      formData.append('city', data.city);
      formData.append('notes', data.notes || '');
      formData.append('minlife', data.minlife);
      formData.append('maxlife', data.maxlife);
      formData.append('quantityUnit', data.quantityUnit || 'kg');
      const expiry = new Date();
      expiry.setDate(expiry.getDate() + parseInt(data.maxlife));
      formData.append('expiryDate', expiry.toISOString());
      if (discount) {
        formData.append('discountOffer', 'true');
        formData.append('minQuantityForDiscount', data.minQuantityForDiscount);
        formData.append('discountPercentage', data.discountPercentage);
      }
      await addProduct(formData);
      toast.success('Product added successfully!');
      navigate('/farmer/my-products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add product');
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-3xl">
      <PageHeader title="Add Product" subtitle="List a new product on the marketplace" />
      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-foreground mb-2">Product Image</label>
            <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files[0])}
              className="block w-full text-sm text-muted file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:bg-surface-raised file:text-foreground file:font-semibold hover:file:bg-surface transition-colors cursor-pointer border border-border rounded-xl p-1" />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Product Name" error={errors.name?.message} {...register('name', { required: 'Required' })} />
            <Select label="Category" options={PRODUCT_CATEGORIES.map((c) => ({ value: c, label: c }))}
              error={errors.category?.message} {...register('category', { required: 'Required' })} />
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <Input label="Price (₹)" type="number" error={errors.price?.message} {...register('price', { required: 'Required' })} />
            <Input label="Quantity" type="number" error={errors.quantity?.message} {...register('quantity', { required: 'Required' })} />
            <Input label="Unit" placeholder="kg" {...register('quantityUnit')} />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Weight" placeholder="1 kg" error={errors.weight?.message} {...register('weight', { required: 'Required' })} />
            <Input label="City" error={errors.city?.message} {...register('city', { required: 'Required' })} />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Min Shelf Life (days)" type="number" error={errors.minlife?.message} {...register('minlife', { required: 'Required' })} />
            <Input label="Max Shelf Life (days)" type="number" error={errors.maxlife?.message} {...register('maxlife', { required: 'Required' })} />
          </div>
          <Textarea label="Notes" placeholder="Additional details about the product" {...register('notes')} />
          <Checkbox label="Offer bulk discount" checked={discount} onChange={(e) => setDiscount(e.target.checked)} />
          {discount && (
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="Min Quantity for Discount" type="number" {...register('minQuantityForDiscount')} />
              <Input label="Discount %" type="number" {...register('discountPercentage')} />
            </div>
          )}
          <Button type="submit" loading={loading} size="lg">Add Product</Button>
        </form>
      </Card>
    </div>
  );
};

export default AddProduct;
