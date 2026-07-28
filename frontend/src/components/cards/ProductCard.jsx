import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShoppingCart } from 'lucide-react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { formatCurrency } from '../../utils/formatters';

const ProductCard = ({ product, onAddToCart, showAddButton = true, index = 0 }) => {
  const discounted =
    product.discount && product.quantityForDiscount && product.discountPercentage;
  
  const displayWeight = product.weight?.match(/^[0-9.]+$/) 
    ? `${product.weight} ${product.quantityUnit || 'kg'}`
    : product.weight;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="h-full"
    >
      <Card hover padding={false} className="overflow-hidden group flex flex-col h-full">
        <Link to={`/products/${product._id}`} className="block relative overflow-hidden bg-surface-overlay aspect-[4/3]">
          <img
            src={product.image?.url || 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400'}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
          {discounted && (
            <Badge variant="danger" className="absolute top-3 left-3 shadow-sm">
              {product.discountPercentage}% OFF
            </Badge>
          )}
          <Badge variant="primary" className="absolute top-3 right-3 shadow-sm">
            {product.category}
          </Badge>
        </Link>
        <div className="p-5 flex flex-col flex-grow">
          <Link to={`/products/${product._id}`}>
            <h3 className="font-bold text-foreground group-hover:text-primary-600 transition-colors truncate">
              {product.name}
            </h3>
          </Link>
          <p className="text-xs text-muted mt-1">
            {product.city} · {product.owner?.name || 'Local Farmer'}
          </p>
          <div className="mt-auto pt-4 flex items-center justify-between">
            <div>
              <span className="text-lg font-bold text-primary-600">{formatCurrency(product.price)}</span>
              <span className="text-xs text-muted ml-1">/ {displayWeight}</span>
            </div>
            {showAddButton && onAddToCart && (
              <Button
                size="sm"
                onClick={(e) => { e.preventDefault(); onAddToCart(product); }}
                leftIcon={<ShoppingCart size={16} />}
              >
                Add
              </Button>
            )}
          </div>
        </div>
      </Card>
    </motion.div>
  );
};

export default ProductCard;
