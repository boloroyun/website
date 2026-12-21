'use client';

import React, { useEffect, useState } from 'react';
import CategoriesTopBar from '../CategoriesTopBar';

interface NavItem {
  name: string;
  href: string;
  children?: NavItem[];
}

export function ClientCategoriesTopBar() {
  const [categories, setCategories] = useState([] as NavItem[]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/navigation');
        if (!response.ok) {
          throw new Error('Failed to fetch navigation data');
        }

        const data = await response.json();
        const allNavItems = data.success ? data.data || [] : [];

        // Filter to get categories
        const filteredCategories = allNavItems.filter((item: NavItem) => {
          const excludedItems = ['CRAZY DEALS', 'SHOP ALL', 'BESTSELLERS'];
          return !excludedItems.includes(item.name);
        });

        setCategories(filteredCategories);
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };

    fetchCategories();
  }, []);

  return <CategoriesTopBar categories={categories} />;
}
