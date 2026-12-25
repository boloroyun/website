import CategoriesTopBar from './CategoriesTopBar';
import {storefrontNavigation} from '@/lib/storefront-navigation';

export default function TopBarWrapper() {
  return <CategoriesTopBar categories={storefrontNavigation}/>;
}
