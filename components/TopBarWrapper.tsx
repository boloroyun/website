import CategoriesTopBar from './CategoriesTopBar';

// A stable, small navigation menu replaces database-fed promotional categories.
// Preserve catalog submenus through CategoriesTopBar's existing navigation helpers.
const primaryCategories = [
  {name:'CABINETS',href:'/category/cabinets'},
  {name:'COUNTERTOPS',href:'/countertops/supplier-catalog'},
  {name:'PROJECTS',href:'/gallery'},
  {name:'ABOUT',href:'/about'},
  {name:'CONTACT',href:'/contact'},
];

export default function TopBarWrapper() {
  return <CategoriesTopBar categories={primaryCategories}/>;
}
