import { Search } from 'lucide-react';
import Input from './Input';

const SearchInput = ({ value, onChange, placeholder = 'Search...', className = '', ...props }) => (
  <Input
    type="search"
    value={value}
    onChange={onChange}
    placeholder={placeholder}
    leftIcon={<Search size={18} />}
    className={className}
    {...props}
  />
);

export default SearchInput;
